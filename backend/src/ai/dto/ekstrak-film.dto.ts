import { BadRequestException } from '@nestjs/common';

export class EkstrakFilmDto {
  teks!: string;
}

export const MIN_TEKS_LENGTH = 5;
export const MAX_TEKS_LENGTH = 1000;

/**
 * Validasi input DTO sebelum teks dikirim ke model LLM.
 * Memastikan field `teks` adalah string valid dengan panjang 5–1000 karakter.
 */
export function validateEkstrakFilmInput(body: unknown): EkstrakFilmDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Body request harus berupa objek JSON.');
  }

  const rawTeks = (body as Record<string, unknown>).teks;
  if (typeof rawTeks !== 'string') {
    throw new BadRequestException('Field "teks" wajib diisi dan berupa string.');
  }

  const teks = rawTeks.trim();
  if (teks.length < MIN_TEKS_LENGTH) {
    throw new BadRequestException(
      `Deskripsi film minimal ${MIN_TEKS_LENGTH} karakter.`,
    );
  }

  if (teks.length > MAX_TEKS_LENGTH) {
    throw new BadRequestException(
      `Deskripsi film maksimal ${MAX_TEKS_LENGTH} karakter.`,
    );
  }

  const dto = new EkstrakFilmDto();
  dto.teks = teks;
  return dto;
}
