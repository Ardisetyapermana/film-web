import { BadRequestException } from '@nestjs/common';

export interface CreateDiaryDto {
  filmId: number;
  tanggalTonton: Date;
  rating: number;
  ulasan: string | null;
  rewatch?: boolean;
}

export interface UpdateDiaryDto {
  tanggalTonton?: Date;
  rating?: number;
  ulasan?: string | null;
  rewatch?: boolean;
}

function parseDate(value: unknown, fallbackNow: boolean): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value.trim());
    if (!Number.isNaN(parsed.getTime())) return parsed;
    throw new BadRequestException('Format tanggalTonton tidak valid.');
  }
  if (fallbackNow && (value === undefined || value === null || value === '')) {
    return new Date();
  }
  throw new BadRequestException('Tanggal tonton wajib diisi dengan format valid.');
}

function parseRating(value: unknown): number {
  if (value === undefined || value === null || value === '') return 0;
  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num) || num < 0 || num > 10) {
    throw new BadRequestException('Rating harus berupa angka antara 0 dan 10.');
  }
  return Number(num.toFixed(1));
}

function parseUlasan(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') {
    throw new BadRequestException('Ulasan harus berupa string.');
  }
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 1000) : null;
}

export function validateCreateDiaryInput(body: unknown): CreateDiaryDto {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Body request harus berupa objek JSON.');
  }

  const raw = body as Record<string, unknown>;
  const filmId = Number(raw.filmId);
  if (!Number.isInteger(filmId) || filmId <= 0) {
    throw new BadRequestException('filmId wajib berupa bilangan bulat positif.');
  }

  return {
    filmId,
    tanggalTonton: parseDate(raw.tanggalTonton, true),
    rating: parseRating(raw.rating),
    ulasan: parseUlasan(raw.ulasan),
    ...(raw.rewatch !== undefined ? { rewatch: Boolean(raw.rewatch) } : {}),
  };
}

export function validateUpdateDiaryInput(body: unknown): UpdateDiaryDto {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Body update harus berupa objek JSON.');
  }

  const raw = body as Record<string, unknown>;
  const dto: UpdateDiaryDto = {};

  if (raw.tanggalTonton !== undefined) {
    dto.tanggalTonton = parseDate(raw.tanggalTonton, false);
  }
  if (raw.rating !== undefined) {
    dto.rating = parseRating(raw.rating);
  }
  if (raw.ulasan !== undefined) {
    dto.ulasan = parseUlasan(raw.ulasan);
  }
  if (raw.rewatch !== undefined) {
    dto.rewatch = Boolean(raw.rewatch);
  }

  if (Object.keys(dto).length === 0) {
    throw new BadRequestException('Body update entri diary tidak boleh kosong.');
  }

  return dto;
}
