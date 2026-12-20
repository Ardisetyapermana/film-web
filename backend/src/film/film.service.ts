import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { fetchTmdbPoster } from '../ai/tmdb.helper.js';

export type FilmStatus = 'WATCHED' | 'WATCHLIST';

export type FilmData = {
  judul: string;
  sutradara: string;
  tahun: number;
  genre: string;
  rating?: number;
  posterUrl?: string | null;
  status?: FilmStatus;
  ulasan?: string | null;
  tanggalTonton?: string | Date | null;
  favorit?: boolean;
  rewatch?: boolean;
};

function sanitizeStatus(value: unknown): FilmStatus {
  if (typeof value === 'string' && value.toUpperCase() === 'WATCHLIST') {
    return 'WATCHLIST';
  }
  return 'WATCHED';
}

function sanitizeOptionalUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed.slice(0, 500);
}

function sanitizeOptionalDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== 'string' && typeof value !== 'number') {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const FILM_INCLUDE = {
  diaryEntries: {
    orderBy: [{ tanggalTonton: 'desc' as const }, { id: 'desc' as const }],
  },
};

@Injectable()
export class FilmService {
  constructor(private prisma: PrismaService) {}

  findAll(status?: string) {
    const where =
      status && ['WATCHED', 'WATCHLIST'].includes(status.toUpperCase())
        ? { status: status.toUpperCase() }
        : undefined;
    return this.prisma.film.findMany({
      where,
      include: FILM_INCLUDE,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
  }

  async findOne(id: number) {
    const film = await this.prisma.film.findUnique({
      where: { id },
      include: FILM_INCLUDE,
    });
    if (!film) {
      throw new NotFoundException(`Film dengan id ${id} tidak ditemukan`);
    }
    return film;
  }

  async create(data: FilmData) {
    const status = sanitizeStatus(data.status);
    const ratingNum =
      data.rating === undefined || data.rating === null
        ? 0
        : Number(data.rating);

    if (
      !data.judul?.trim() ||
      !data.sutradara?.trim() ||
      !data.genre?.trim() ||
      !Number.isInteger(Number(data.tahun))
    ) {
      throw new BadRequestException(
        'Judul, sutradara, genre, dan tahun (bilangan bulat) wajib diisi.',
      );
    }

    const judulClean = data.judul.trim();
    const tahunNum = Number(data.tahun);
    const ulasanClean =
      typeof data.ulasan === 'string' && data.ulasan.trim()
        ? data.ulasan.trim().slice(0, 1000)
        : null;
    const ratingClean =
      status === 'WATCHLIST'
        ? 0
        : Number(Math.min(10, Math.max(0, ratingNum || 0)).toFixed(1));
    const tanggalTonton =
      status === 'WATCHLIST'
        ? null
        : (sanitizeOptionalDate(data.tanggalTonton) ?? new Date());

    // Cek apakah film yang sama (judul + tahun) sudah ada di katalog agar tidak duplikat
    const existingFilm = await this.prisma.film.findFirst({
      where: {
        judul: { equals: judulClean, mode: 'insensitive' },
        tahun: tahunNum,
      },
      include: FILM_INCLUDE,
    });

    if (existingFilm) {
      if (status === 'WATCHED') {
        const isRewatch =
          data.rewatch !== undefined
            ? Boolean(data.rewatch)
            : existingFilm.diaryEntries.length > 0;

        await this.prisma.diaryEntry.create({
          data: {
            filmId: existingFilm.id,
            tanggalTonton: tanggalTonton ?? new Date(),
            rating: ratingClean,
            ulasan: ulasanClean,
            rewatch: isRewatch,
          },
        });

        // Sinkronkan ringkasan Film dari entri diary terbaru
        const latest = await this.prisma.diaryEntry.findFirst({
          where: { filmId: existingFilm.id },
          orderBy: [{ tanggalTonton: 'desc' }, { id: 'desc' }],
        });

        return this.prisma.film.update({
          where: { id: existingFilm.id },
          data: {
            status: 'WATCHED',
            rating: latest?.rating ?? ratingClean,
            tanggalTonton: latest?.tanggalTonton ?? tanggalTonton,
            ulasan: latest?.ulasan ?? ulasanClean,
            ...(data.favorit !== undefined
              ? { favorit: Boolean(data.favorit) }
              : {}),
          },
          include: FILM_INCLUDE,
        });
      }

      // Jika sudah ada di katalog dan pengguna meminta Watchlist, kembalikan film yang ada
      return existingFilm;
    }

    // Ambil poster otomatis dari TMDB bila belum tersedia
    const posterUrl =
      sanitizeOptionalUrl(data.posterUrl) ??
      (await fetchTmdbPoster(judulClean, tahunNum));

    return this.prisma.film.create({
      data: {
        judul: judulClean,
        sutradara: data.sutradara.trim(),
        tahun: tahunNum,
        genre: data.genre.trim(),
        rating: ratingClean,
        posterUrl,
        status,
        ulasan: ulasanClean,
        tanggalTonton,
        favorit: status === 'WATCHED' ? Boolean(data.favorit) : false,
        ...(status === 'WATCHED'
          ? {
              diaryEntries: {
                create: {
                  tanggalTonton: tanggalTonton ?? new Date(),
                  rating: ratingClean,
                  ulasan: ulasanClean,
                  rewatch: Boolean(data.rewatch),
                },
              },
            }
          : {}),
      },
      include: FILM_INCLUDE,
    });
  }

  async update(id: number, data: Partial<FilmData>) {
    if (!data || Object.keys(data).length === 0) {
      throw new BadRequestException('Body update tidak boleh kosong.');
    }

    const existing = await this.findOne(id);
    const updatePayload: Record<string, unknown> = {};

    const nextJudul =
      data.judul !== undefined ? String(data.judul).trim() : existing.judul;
    const nextTahun =
      data.tahun !== undefined ? Number(data.tahun) : existing.tahun;

    if (data.judul !== undefined) updatePayload.judul = nextJudul;
    if (data.sutradara !== undefined) {
      updatePayload.sutradara = String(data.sutradara).trim();
    }
    if (data.tahun !== undefined) updatePayload.tahun = nextTahun;
    if (data.genre !== undefined) updatePayload.genre = String(data.genre).trim();
    if (data.rating !== undefined) {
      const r = Number(data.rating);
      updatePayload.rating = Number.isNaN(r)
        ? existing.rating
        : Number(Math.min(10, Math.max(0, r)).toFixed(1));
    }
    if (data.posterUrl !== undefined) {
      updatePayload.posterUrl = sanitizeOptionalUrl(data.posterUrl);
    } else if (
      data.judul !== undefined ||
      data.tahun !== undefined ||
      !existing.posterUrl
    ) {
      const fetched = await fetchTmdbPoster(nextJudul, nextTahun);
      if (fetched) {
        updatePayload.posterUrl = fetched;
      }
    }
    if (data.status !== undefined) {
      const nextStatus = sanitizeStatus(data.status);
      updatePayload.status = nextStatus;
      if (nextStatus === 'WATCHLIST') {
        updatePayload.favorit = false;
      }
    }
    if (data.ulasan !== undefined) {
      updatePayload.ulasan =
        typeof data.ulasan === 'string' && data.ulasan.trim()
          ? data.ulasan.trim().slice(0, 1000)
          : null;
    }
    if (data.tanggalTonton !== undefined) {
      updatePayload.tanggalTonton = sanitizeOptionalDate(data.tanggalTonton);
    }
    if (data.favorit !== undefined) {
      updatePayload.favorit = Boolean(data.favorit);
    }

    return this.prisma.film.update({
      where: { id },
      data: updatePayload,
      include: FILM_INCLUDE,
    });
  }

  async syncPostersFromTmdb() {
    if (!process.env.TMDB_API_KEY?.trim()) {
      throw new BadRequestException(
        'TMDB_API_KEY belum diisi di backend/.env.',
      );
    }

    const tanpaPoster = await this.prisma.film.findMany({
      where: { posterUrl: null },
    });

    let diperbarui = 0;
    for (const film of tanpaPoster) {
      const poster = await fetchTmdbPoster(film.judul, film.tahun);
      if (poster) {
        await this.prisma.film.update({
          where: { id: film.id },
          data: { posterUrl: poster },
        });
        diperbarui += 1;
      }
    }

    return {
      totalDiperiksa: tanpaPoster.length,
      diperbarui,
    };
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.film.delete({ where: { id } });
  }

  async statistik() {
    const [
      total,
      totalDitonton,
      totalWatchlist,
      totalFavorit,
      totalDiaryEntries,
      agg,
    ] = await Promise.all([
      this.prisma.film.count(),
      this.prisma.film.count({ where: { status: 'WATCHED' } }),
      this.prisma.film.count({ where: { status: 'WATCHLIST' } }),
      this.prisma.film.count({ where: { favorit: true } }),
      this.prisma.diaryEntry.count(),
      this.prisma.film.aggregate({
        where: { status: 'WATCHED', rating: { gt: 0 } },
        _avg: { rating: true },
        _max: { rating: true },
      }),
    ]);

    return {
      total,
      totalDitonton,
      totalWatchlist,
      totalFavorit,
      totalDiaryEntries,
      rataRating:
        agg._avg.rating !== null ? Number(agg._avg.rating.toFixed(1)) : 0,
      ratingTertinggi: agg._max.rating ?? 0,
    };
  }
}
