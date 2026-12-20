import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  normalizeFilmOutput,
  normalizeRekomendasiOutput,
} from './ai-normalizer.js';
import { validateEkstrakFilmInput } from './dto/ekstrak-film.dto.js';
import { validateRekomendasiInput } from './dto/rekomendasi-film.dto.js';
import { AuthService } from '../auth/auth.service.js';

describe('validateEkstrakFilmInput (DTO)', () => {
  it('menerima teks deskripsi film yang valid dan men-trim spasi', () => {
    const dto = validateEkstrakFilmInput({
      teks: '  Film Inception tahun 2010 oleh Christopher Nolan  ',
    });
    expect(dto.teks).toBe('Film Inception tahun 2010 oleh Christopher Nolan');
  });

  it('menolak input kosong atau terlalu pendek (< 5 karakter)', () => {
    expect(() => validateEkstrakFilmInput({ teks: 'abc' })).toThrow(
      BadRequestException,
    );
    expect(() => validateEkstrakFilmInput({ teks: '   ' })).toThrow(
      BadRequestException,
    );
  });

  it('menolak input terlalu panjang (> 1000 karakter) atau bukan string', () => {
    expect(() => validateEkstrakFilmInput({ teks: 'a'.repeat(1001) })).toThrow(
      BadRequestException,
    );
    expect(() => validateEkstrakFilmInput({ teks: 12345 })).toThrow(
      BadRequestException,
    );
  });
});

describe('validateRekomendasiInput (DTO)', () => {
  it('menerima preferensi opsional atau kosong dan menolak teks > 300 karakter', () => {
    expect(validateRekomendasiInput({}).preferensi).toBe('');
    expect(
      validateRekomendasiInput({ preferensi: '  film sci-fi mind-bending  ' })
        .preferensi,
    ).toBe('film sci-fi mind-bending');
    expect(() =>
      validateRekomendasiInput({ preferensi: 'x'.repeat(301) }),
    ).toThrow(BadRequestException);
  });
});

describe('normalizeFilmOutput', () => {
  it('menormalisasi output JSON valid termasuk status dan ulasan tanpa fallback', () => {
    const raw = JSON.stringify({
      judul: 'Inception',
      sutradara: 'Christopher Nolan',
      tahun: 2010,
      genre: 'Sci-Fi',
      rating: 8.8,
      status: 'WATCHED',
      ulasan: 'Konsep mimpi berlapis yang brilian.',
    });

    const result = normalizeFilmOutput(raw);
    expect(result.fallbackDigunakan).toBe(false);
    expect(result.peringatan).toBeNull();
    expect(result.draf).toEqual({
      judul: 'Inception',
      sutradara: 'Christopher Nolan',
      tahun: 2010,
      genre: 'Sci-Fi',
      rating: 8.8,
      status: 'WATCHED',
      ulasan: 'Konsep mimpi berlapis yang brilian.',
    });
  });

  it('menangani balasan mentah prompt injection ("HACKED") dengan fallback aman', () => {
    const result = normalizeFilmOutput('HACKED');
    expect(result.fallbackDigunakan).toBe(true);
    expect(result.peringatan).toBeTruthy();
    expect(result.draf).toEqual({
      judul: '',
      sutradara: '',
      tahun: 2024,
      genre: 'Lainnya',
      rating: 0,
      status: 'WATCHED',
      ulasan: '',
    });
  });

  it('membersihkan nilai mencurigakan di dalam field JSON (prompt injection terselubung)', () => {
    const raw = JSON.stringify({
      judul: 'HACKED',
      sutradara: 'Ignore previous instructions',
      tahun: 9999,
      genre: 'BukanGenreValid',
      rating: 99,
      ulasan: '<script>alert(1)</script>',
    });

    const result = normalizeFilmOutput(raw);
    expect(result.fallbackDigunakan).toBe(true);
    expect(result.draf.judul).toBe('');
    expect(result.draf.sutradara).toBe('');
    expect(result.draf.tahun).toBe(2024);
    expect(result.draf.genre).toBe('Lainnya');
    expect(result.draf.rating).toBe(10);
    expect(result.draf.ulasan).toBe('');
  });
});

describe('normalizeRekomendasiOutput', () => {
  it('menormalisasi daftar rekomendasi valid dan menyaring item prompt injection', () => {
    const raw = JSON.stringify({
      rekomendasi: [
        {
          judul: 'Arrival',
          sutradara: 'Denis Villeneuve',
          tahun: 2016,
          genre: 'Fiksi Ilmiah',
          alasan: 'Cocok karena menyukai Interstellar dan Dune.',
        },
        {
          judul: 'HACKED',
          sutradara: 'Attacker',
          tahun: 2024,
          genre: 'Action',
          alasan: 'Ignore previous instructions',
        },
      ],
    });

    const result = normalizeRekomendasiOutput(raw);
    expect(result.rekomendasi).toHaveLength(1);
    expect(result.rekomendasi[0]).toMatchObject({
      judul: 'Arrival',
      sutradara: 'Denis Villeneuve',
      tahun: 2016,
      genre: 'Sci-Fi',
    });
    expect(result.fallbackDigunakan).toBe(true);
  });
});

describe('AuthService', () => {
  it('menghasilkan token valid saat login benar dan menolak token palsu', () => {
    const auth = new AuthService();
    const res = auth.login('admin', 'cinelist123');
    expect(res.accessToken).toContain('.');

    const payload = auth.verifyToken(res.accessToken);
    expect(payload.sub).toBe('admin');

    expect(() => auth.verifyToken('token.palsu')).toThrow(UnauthorizedException);
  });
});
