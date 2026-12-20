import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { FilmService } from './film.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TmdbService } from '../integrations/tmdb.service.js';

describe('FilmService', () => {
  let service: FilmService;
  let prismaMock: {
    film: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      aggregate: ReturnType<typeof vi.fn>;
    };
    diaryEntry: {
      create: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
  };
  let tmdbMock: { fetchPoster: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    prismaMock = {
      film: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
        aggregate: vi.fn(),
      },
      diaryEntry: {
        create: vi.fn(),
        findFirst: vi.fn(),
        count: vi.fn(),
      },
    };
    tmdbMock = {
      fetchPoster: vi.fn().mockResolvedValue(null),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilmService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: TmdbService, useValue: tmdbMock },
      ],
    }).compile();

    service = module.get<FilmService>(FilmService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('menolak pembuatan film jika tahun di luar rentang 1888-2030 atau tidak valid', async () => {
    await expect(
      service.create({
        judul: 'Film Uji',
        sutradara: 'Sutradara Uji',
        tahun: 'bukan-angka',
        genre: 'Drama',
        rating: 8,
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({
        judul: 'Film Uji',
        sutradara: 'Sutradara Uji',
        tahun: 1700,
        genre: 'Drama',
        rating: 8,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('menambah entri diary rewatch tanpa membuat film duplikat saat film sudah ada', async () => {
    prismaMock.film.findFirst.mockResolvedValue({
      id: 5,
      judul: 'Inception',
      tahun: 2010,
      favorit: true,
      diaryEntries: [{ id: 1 }],
    });
    prismaMock.diaryEntry.create.mockResolvedValue({ id: 2 });
    prismaMock.diaryEntry.findFirst.mockResolvedValue({
      id: 2,
      rating: 9.2,
      tanggalTonton: new Date('2026-12-20'),
      ulasan: 'Tontonan ulang makin seru',
    });
    prismaMock.film.update.mockResolvedValue({ id: 5, rating: 9.2 });

    await service.create({
      judul: 'Inception',
      sutradara: 'Christopher Nolan',
      tahun: 2010,
      genre: 'Sci-Fi',
      rating: 9.2,
      status: 'WATCHED',
      ulasan: 'Tontonan ulang makin seru',
    });

    expect(prismaMock.film.create).not.toHaveBeenCalled();
    expect(prismaMock.diaryEntry.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ filmId: 5, rewatch: true }),
      }),
    );
  });
});
