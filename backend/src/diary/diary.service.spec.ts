import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { DiaryService } from './diary.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

function createMockPrisma() {
  return {
    film: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    diaryEntry: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
}

describe('DiaryService', () => {
  it('menandai rewatch otomatis = true jika film sudah pernah dicatat di diary sebelumnya', async () => {
    const prisma = createMockPrisma();
    prisma.film.findUnique.mockResolvedValue({ id: 5, judul: 'Inception' });
    prisma.diaryEntry.count.mockResolvedValue(1);
    prisma.diaryEntry.create.mockResolvedValue({ id: 20, filmId: 5 });
    prisma.diaryEntry.findFirst.mockResolvedValue({
      id: 20,
      filmId: 5,
      rating: 9.5,
      tanggalTonton: new Date('2026-12-20'),
      ulasan: 'Makin paham setelah ditonton kedua kali.',
    });
    prisma.film.update.mockResolvedValue({ id: 5 });
    prisma.diaryEntry.findUnique.mockResolvedValue({
      id: 20,
      filmId: 5,
      rewatch: true,
      rating: 9.5,
      film: { id: 5, judul: 'Inception' },
    });

    const service = new DiaryService(prisma as unknown as PrismaService);
    const result = await service.create({
      filmId: 5,
      tanggalTonton: '2026-12-20',
      rating: 9.5,
      ulasan: 'Makin paham setelah ditonton kedua kali.',
    });

    expect(prisma.diaryEntry.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          filmId: 5,
          rewatch: true,
          rating: 9.5,
        }),
      }),
    );
    expect(prisma.film.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 5 },
        data: expect.objectContaining({
          status: 'WATCHED',
          rating: 9.5,
        }),
      }),
    );
    expect(result?.rewatch).toBe(true);
  });

  it('menolak rating di luar 0-10 atau filmId tidak valid', async () => {
    const prisma = createMockPrisma();
    prisma.film.findUnique.mockResolvedValue({ id: 5, judul: 'Inception' });
    prisma.diaryEntry.count.mockResolvedValue(0);

    const service = new DiaryService(prisma as unknown as PrismaService);

    await expect(
      service.create({ filmId: 0, rating: 8 }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({ filmId: 5, rating: 12 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('menghapus satu entri diary tanpa menghapus Film induknya dan menyinkronkan ringkasan Film', async () => {
    const prisma = createMockPrisma();
    prisma.diaryEntry.findUnique.mockResolvedValue({
      id: 20,
      filmId: 5,
      film: { id: 5, judul: 'Inception' },
    });
    prisma.diaryEntry.delete.mockResolvedValue({ id: 20 });
    prisma.diaryEntry.findFirst.mockResolvedValue({
      id: 10,
      filmId: 5,
      rating: 8.8,
      tanggalTonton: new Date('2026-11-12'),
      ulasan: 'Ulasan tontonan pertama',
    });
    prisma.film.update.mockResolvedValue({ id: 5, rating: 8.8 });

    const service = new DiaryService(prisma as unknown as PrismaService);
    await service.remove(20);

    expect(prisma.diaryEntry.delete).toHaveBeenCalledWith({ where: { id: 20 } });
    expect(prisma.film.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 5 },
        data: expect.objectContaining({
          rating: 8.8,
          ulasan: 'Ulasan tontonan pertama',
        }),
      }),
    );
  });

  it('memindahkan film kembali ke WATCHLIST jika entri diary terakhir dihapus', async () => {
    const prisma = createMockPrisma();
    prisma.diaryEntry.findUnique.mockResolvedValue({
      id: 10,
      filmId: 17,
      film: { id: 17, judul: 'Oppenheimer' },
    });
    prisma.diaryEntry.delete.mockResolvedValue({ id: 10 });
    prisma.diaryEntry.findFirst.mockResolvedValue(null);
    prisma.film.update.mockResolvedValue({ id: 17, status: 'WATCHLIST' });

    const service = new DiaryService(prisma as unknown as PrismaService);
    await service.remove(10);

    expect(prisma.film.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 17 },
        data: expect.objectContaining({
          status: 'WATCHLIST',
          favorit: false,
          rating: 0,
          tanggalTonton: null,
          ulasan: null,
        }),
      }),
    );
  });

  it('melempar NotFoundException jika entri diary tidak ditemukan', async () => {
    const prisma = createMockPrisma();
    prisma.diaryEntry.findUnique.mockResolvedValue(null);

    const service = new DiaryService(prisma as unknown as PrismaService);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
