import { BadRequestException } from '@nestjs/common';

export type FilmStatus = 'WATCHED' | 'WATCHLIST';

export interface CreateFilmDto {
  judul: string;
  sutradara: string;
  tahun: number;
  genre: string;
  rating: number;
  posterUrl?: string | null;
  status: FilmStatus;
  ulasan?: string | null;
  tanggalTonton?: Date | null;
  favorit: boolean;
  rewatch?: boolean;
}

export interface UpdateFilmDto {
  judul?: string;
  sutradara?: string;
  tahun?: number;
  genre?: string;
  rating?: number;
  posterUrl?: string | null;
  status?: FilmStatus;
  ulasan?: string | null;
  tanggalTonton?: Date | null;
  favorit?: boolean;
}

const MIN_YEAR = 1888;
const MAX_YEAR = 2030;

function parseStatus(value: unknown): FilmStatus {
  if (value === undefined || value === null || value === '') return 'WATCHED';
  if (typeof value !== 'string') {
    throw new BadRequestException('Status harus WATCHED atau WATCHLIST.');
  }
  const upper = value.trim().toUpperCase();
  if (upper !== 'WATCHED' && upper !== 'WATCHLIST') {
    throw new BadRequestException('Status harus WATCHED atau WATCHLIST.');
  }
  return upper;
}

function parseOptionalUrl(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw new BadRequestException('posterUrl harus berupa string URL valid.');
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new BadRequestException('posterUrl harus diawali http:// atau https://.');
  }
  return trimmed.slice(0, 500);
}

function parseOptionalDate(value: unknown): Date | null {
  if (value === undefined || value === null || value === '') return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new BadRequestException('Format tanggalTonton tidak valid.');
    }
    return value;
  }
  if (typeof value !== 'string' && typeof value !== 'number') {
    throw new BadRequestException('Format tanggalTonton tidak valid.');
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new BadRequestException('Format tanggalTonton tidak valid.');
  }
  return parsed;
}

function parseYear(value: unknown): number {
  const num = Number(value);
  if (
    value === '' ||
    value === null ||
    value === undefined ||
    !Number.isInteger(num) ||
    num < MIN_YEAR ||
    num > MAX_YEAR
  ) {
    throw new BadRequestException(
      `Tahun harus berupa bilangan bulat antara ${MIN_YEAR} dan ${MAX_YEAR}.`,
    );
  }
  return num;
}

function parseRating(value: unknown): number {
  if (value === undefined || value === null || value === '') return 0;
  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num) || num < 0 || num > 10) {
    throw new BadRequestException('Rating harus berupa angka antara 0 dan 10.');
  }
  return Number(num.toFixed(1));
}

function parseRequiredString(value: unknown, field: string, maxLen: number): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new BadRequestException(`Field "${field}" wajib diisi.`);
  }
  return value.trim().slice(0, maxLen);
}

export function validateCreateFilmInput(body: unknown): CreateFilmDto {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Body request harus berupa objek JSON.');
  }

  const raw = body as Record<string, unknown>;
  const status = parseStatus(raw.status);
  const judul = parseRequiredString(raw.judul, 'judul', 150);
  const sutradara = parseRequiredString(raw.sutradara, 'sutradara', 120);
  const genre = parseRequiredString(raw.genre, 'genre', 60);
  const tahun = parseYear(raw.tahun);
  const rating = status === 'WATCHLIST' ? 0 : parseRating(raw.rating);
  const posterUrl = parseOptionalUrl(raw.posterUrl);
  const ulasan =
    typeof raw.ulasan === 'string' && raw.ulasan.trim()
      ? raw.ulasan.trim().slice(0, 1000)
      : null;
  const tanggalTonton =
    status === 'WATCHLIST' ? null : (parseOptionalDate(raw.tanggalTonton) ?? new Date());

  return {
    judul,
    sutradara,
    tahun,
    genre,
    rating,
    posterUrl,
    status,
    ulasan,
    tanggalTonton,
    favorit: status === 'WATCHED' ? Boolean(raw.favorit) : false,
    ...(raw.rewatch !== undefined ? { rewatch: Boolean(raw.rewatch) } : {}),
  };
}

export function validateUpdateFilmInput(body: unknown): UpdateFilmDto {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Body update harus berupa objek JSON.');
  }

  const raw = body as Record<string, unknown>;
  const dto: UpdateFilmDto = {};

  if (raw.judul !== undefined) {
    dto.judul = parseRequiredString(raw.judul, 'judul', 150);
  }
  if (raw.sutradara !== undefined) {
    dto.sutradara = parseRequiredString(raw.sutradara, 'sutradara', 120);
  }
  if (raw.genre !== undefined) {
    dto.genre = parseRequiredString(raw.genre, 'genre', 60);
  }
  if (raw.tahun !== undefined) {
    dto.tahun = parseYear(raw.tahun);
  }
  if (raw.rating !== undefined) {
    dto.rating = parseRating(raw.rating);
  }
  if (raw.posterUrl !== undefined) {
    dto.posterUrl = parseOptionalUrl(raw.posterUrl);
  }
  if (raw.status !== undefined) {
    dto.status = parseStatus(raw.status);
  }
  if (raw.ulasan !== undefined) {
    dto.ulasan =
      typeof raw.ulasan === 'string' && raw.ulasan.trim()
        ? raw.ulasan.trim().slice(0, 1000)
        : null;
  }
  if (raw.tanggalTonton !== undefined) {
    dto.tanggalTonton = parseOptionalDate(raw.tanggalTonton);
  }
  if (raw.favorit !== undefined) {
    dto.favorit = Boolean(raw.favorit);
  }

  if (Object.keys(dto).length === 0) {
    throw new BadRequestException('Body update tidak boleh kosong.');
  }

  return dto;
}
