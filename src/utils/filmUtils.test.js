/** @format */

import { describe, it, expect } from 'vitest';
import {
  hitungStatistikFilm,
  validasiFilm,
  filterFilm,
  kelompokkanDiaryPerBulan,
} from './filmUtils';

const sampleFilm = [
  {
    id: 1,
    judul: 'Inception',
    sutradara: 'Christopher Nolan',
    tahun: 2010,
    genre: 'Sci-Fi',
    rating: 8.8,
  },
  {
    id: 2,
    judul: 'Parasite',
    sutradara: 'Bong Joon-ho',
    tahun: 2019,
    genre: 'Thriller',
    rating: 8.5,
  },
  {
    id: 3,
    judul: 'Laskar Pelangi',
    sutradara: 'Riri Riza',
    tahun: 2008,
    genre: 'Drama',
    rating: 7.8,
  },
];

describe('hitungStatistikFilm', () => {
  it('menghitung total, rata-rata rating, dan film terbaik dengan benar (happy path)', () => {
    // Arrange
    const daftar = [...sampleFilm];

    // Act
    const hasil = hitungStatistikFilm(daftar);

    // Assert
    expect(hasil.total).toBe(3);
    expect(hasil.rataRating).toBe(8.4);
    expect(hasil.filmTerbaik?.judul).toBe('Inception');
  });

  it('mengembalikan nilai nol dan null saat daftar film kosong (edge case)', () => {
    // Arrange
    const daftarKosong = [];

    // Act
    const hasil = hitungStatistikFilm(daftarKosong);

    // Assert
    expect(hasil).toEqual({ total: 0, rataRating: 0, filmTerbaik: null });
  });

  it('tidak mengubah urutan array asli dan aman terhadap input bukan array (invalid input)', () => {
    // Arrange
    const daftarAsli = [sampleFilm[2], sampleFilm[0]];
    const snapshotUrutan = daftarAsli.map((f) => f.id);

    // Act
    const hasilNormal = hitungStatistikFilm(daftarAsli);
    const hasilInvalid = hitungStatistikFilm(null);

    // Assert
    expect(hasilNormal.filmTerbaik?.id).toBe(1);
    expect(daftarAsli.map((f) => f.id)).toEqual(snapshotUrutan);
    expect(hasilInvalid).toEqual({ total: 0, rataRating: 0, filmTerbaik: null });
  });
});

describe('validasiFilm', () => {
  it('mengembalikan valid true untuk data film yang lengkap dan benar (happy path)', () => {
    // Arrange
    const inputValid = {
      judul: 'Interstellar',
      sutradara: 'Christopher Nolan',
      tahun: 2014,
      genre: 'Sci-Fi',
      rating: 8.7,
    };

    // Act
    const hasil = validasiFilm(inputValid);

    // Assert
    expect(hasil.valid).toBe(true);
    expect(hasil.errors).toEqual({});
  });

  it('menolak field teks yang kosong atau hanya berisi spasi (edge case)', () => {
    // Arrange
    const inputSpasi = {
      judul: '   ',
      sutradara: '',
      tahun: 2020,
      genre: '   ',
      rating: 8.0,
    };

    // Act
    const hasil = validasiFilm(inputSpasi);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.judul).toBeDefined();
    expect(hasil.errors.sutradara).toBeDefined();
    expect(hasil.errors.genre).toBeDefined();
  });

  it('menolak rating di luar rentang 0-10 dan tahun di luar rentang wajar (invalid input)', () => {
    // Arrange
    const inputDiLuarBatas = {
      judul: 'Film Uji',
      sutradara: 'Sutradara Uji',
      tahun: 1800,
      genre: 'Drama',
      rating: 12.5,
    };

    // Act
    const hasil = validasiFilm(inputDiLuarBatas);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.tahun).toBeDefined();
    expect(hasil.errors.rating).toBeDefined();
  });

  it('menangani input null atau undefined tanpa melempar error (invalid input)', () => {
    // Arrange
    const inputNull = null;

    // Act
    const hasil = validasiFilm(inputNull);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.form).toBe('Data film tidak valid');
  });
});

describe('filterFilm', () => {
  it('menyaring film berdasarkan judul atau sutradara secara case-insensitive (happy path)', () => {
    // Arrange
    const kataKunci = '  nolan  ';

    // Act
    const hasil = filterFilm(sampleFilm, kataKunci, 'Semua');

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].judul).toBe('Inception');
  });

  it('menyaring film berdasarkan kombinasi kata kunci dan genre (happy path)', () => {
    // Arrange
    const kataKunci = 'a';
    const genre = 'Thriller';

    // Act
    const hasil = filterFilm(sampleFilm, kataKunci, genre);

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].judul).toBe('Parasite');
  });

  it('mengembalikan semua film saat kata kunci kosong dan genre Semua (edge case)', () => {
    // Arrange
    const kataKunci = '';
    const genre = 'Semua';

    // Act
    const hasil = filterFilm(sampleFilm, kataKunci, genre);

    // Assert
    expect(hasil).toHaveLength(3);
    expect(hasil).not.toBe(sampleFilm);
  });

  it('mengembalikan array kosong jika input daftarFilm bukan array atau tidak ada yang cocok (invalid/edge case)', () => {
    // Arrange
    const daftarInvalid = undefined;

    // Act
    const hasilInvalid = filterFilm(daftarInvalid, 'Inception', 'Semua');
    const hasilTidakCocok = filterFilm(sampleFilm, 'Film Tidak Ada', 'Semua');

    // Assert
    expect(hasilInvalid).toEqual([]);
    expect(hasilTidakCocok).toEqual([]);
  });
});

describe('kelompokkanDiaryPerBulan', () => {
  it('mengelompokkan entri diary per bulan dan mengurutkan dari tanggal terbaru (happy path)', () => {
    // Arrange
    const entries = [
      { id: 1, tanggalTonton: '2026-11-12', rating: 8.8 },
      { id: 2, tanggalTonton: '2026-12-03', rating: 9.0 },
      { id: 3, tanggalTonton: '2026-12-20', rating: 9.2 },
    ];

    // Act
    const grup = kelompokkanDiaryPerBulan(entries);

    // Assert
    expect(grup).toHaveLength(2);
    expect(grup[0].key).toBe('2026-12');
    expect(grup[0].items.map((e) => e.id)).toEqual([3, 2]);
    expect(grup[1].key).toBe('2026-11');
    expect(grup[1].items.map((e) => e.id)).toEqual([1]);
  });

  it('mengembalikan array kosong jika input kosong atau bukan array (edge/invalid case)', () => {
    // Arrange & Act & Assert
    expect(kelompokkanDiaryPerBulan([])).toEqual([]);
    expect(kelompokkanDiaryPerBulan(null)).toEqual([]);
  });
});
