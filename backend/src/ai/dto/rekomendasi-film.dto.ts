import { BadRequestException } from '@nestjs/common';

export class RekomendasiFilmDto {
  preferensi!: string;
}

export const MAX_PREFERENSI_LENGTH = 300;

export function validateRekomendasiInput(body: unknown): RekomendasiFilmDto {
  if (body === undefined || body === null) {
    const dto = new RekomendasiFilmDto();
    dto.preferensi = '';
    return dto;
  }

  if (typeof body !== 'object') {
    throw new BadRequestException('Body request harus berupa objek JSON.');
  }

  const rawPref = (body as Record<string, unknown>).preferensi;
  if (rawPref !== undefined && rawPref !== null && typeof rawPref !== 'string') {
    throw new BadRequestException('Field "preferensi" harus berupa string.');
  }

  const preferensi = typeof rawPref === 'string' ? rawPref.trim() : '';
  if (preferensi.length > MAX_PREFERENSI_LENGTH) {
    throw new BadRequestException(
      `Preferensi maksimal ${MAX_PREFERENSI_LENGTH} karakter.`,
    );
  }

  const dto = new RekomendasiFilmDto();
  dto.preferensi = preferensi;
  return dto;
}
