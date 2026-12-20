import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export type CreateDiaryData = {
  filmId: number;
  tanggalTonton?: string | Date | null;
  rating?: number;
  ulasan?: string | null;
  rewatch?: boolean;
};

export type UpdateDiaryData = {
  tanggalTonton?: string | Date | null;
  rating?: number;
  ulasan?: string | null;
  rewatch?: boolean;
};

function sanitizeDate(value: unknown, fallbackNow = true): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value.trim());
    if (!Number.isNaN(parsed.getTime())) return parsed;
    throw new BadRequestException('Format tanggal tonton tidak valid.');
  }
  if (fallbackNow) return new Date();
  throw new BadRequestException('Tanggal tonton wajib diisi.');
}

function sanitizeRating(value: unknown): number {
  if (value === undefined || value === null || value === '') return 0;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0 || num > 10) {
    throw new BadRequestException('Rating harus berupa angka antara 0 dan 10.');
  }
  return Number(num.toFixed(1));
}

function sanitizeUlasan(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 1000) : null;
}

@Injectable()
export class DiaryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Menyinkronkan ringkasan Film (status, rating, tanggalTonton, ulasan)
   * berdasarkan entri diary terbaru milik film tersebut.
   */
  async syncFilmSummary(filmId: number) {
    const latest = await this.prisma.diaryEntry.findFirst({
      where: { filmId },
      orderBy: [{ tanggalTonton: 'desc' }, { id: 'desc' }],
    });

    if (latest) {
      return this.prisma.film.update({
        where: { id: filmId },
        data: {
          status: 'WATCHED',
          rating: latest.rating,
          tanggalTonton: latest.tanggalTonton,
          ulasan: latest.ulasan,
        },
      });
    }

    return this.prisma.film.update({
      where: { id: filmId },
      data: {
        status: 'WATCHLIST',
        favorit: false,
        rating: 0,
        tanggalTonton: null,
        ulasan: null,
      },
    });
  }

  findAll(filmId?: number) {
    return this.prisma.diaryEntry.findMany({
      where: filmId ? { filmId } : undefined,
      include: {
        film: true,
      },
      orderBy: [{ tanggalTonton: 'desc' }, { id: 'desc' }],
    });
  }

  async findOne(id: number) {
    const entry = await this.prisma.diaryEntry.findUnique({
      where: { id },
      include: { film: true },
    });
    if (!entry) {
      throw new NotFoundException(`Entri diary dengan id ${id} tidak ditemukan`);
    }
    return entry;
  }

  async create(data: CreateDiaryData) {
    const filmId = Number(data?.filmId);
    if (!Number.isInteger(filmId) || filmId <= 0) {
      throw new BadRequestException('filmId wajib berupa bilangan bulat positif.');
    }

    const film = await this.prisma.film.findUnique({ where: { id: filmId } });
    if (!film) {
      throw new NotFoundException(`Film dengan id ${filmId} tidak ditemukan`);
    }

    const existingCount = await this.prisma.diaryEntry.count({
      where: { filmId },
    });

    const tanggalTonton = sanitizeDate(data.tanggalTonton, true);
    const rating = sanitizeRating(data.rating);
    const ulasan = sanitizeUlasan(data.ulasan);
    const rewatch =
      data.rewatch !== undefined ? Boolean(data.rewatch) : existingCount > 0;

    const created = await this.prisma.diaryEntry.create({
      data: {
        filmId,
        tanggalTonton,
        rating,
        ulasan,
        rewatch,
      },
    });

    await this.syncFilmSummary(filmId);

    return this.prisma.diaryEntry.findUnique({
      where: { id: created.id },
      include: { film: true },
    });
  }

  async update(id: number, data: UpdateDiaryData) {
    if (!data || Object.keys(data).length === 0) {
      throw new BadRequestException('Body update entri diary tidak boleh kosong.');
    }

    const existing = await this.findOne(id);
    const updateData: Record<string, unknown> = {};

    if (data.tanggalTonton !== undefined) {
      updateData.tanggalTonton = sanitizeDate(data.tanggalTonton, false);
    }
    if (data.rating !== undefined) {
      updateData.rating = sanitizeRating(data.rating);
    }
    if (data.ulasan !== undefined) {
      updateData.ulasan = sanitizeUlasan(data.ulasan);
    }
    if (data.rewatch !== undefined) {
      updateData.rewatch = Boolean(data.rewatch);
    }

    await this.prisma.diaryEntry.update({
      where: { id },
      data: updateData,
    });

    await this.syncFilmSummary(existing.filmId);

    return this.prisma.diaryEntry.findUnique({
      where: { id },
      include: { film: true },
    });
  }

  async remove(id: number) {
    const existing = await this.findOne(id);
    await this.prisma.diaryEntry.delete({ where: { id } });
    await this.syncFilmSummary(existing.filmId);
    return existing;
  }
}
