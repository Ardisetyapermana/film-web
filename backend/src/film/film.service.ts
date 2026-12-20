import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TmdbService } from '../integrations/tmdb.service.js';
import {
  validateCreateFilmInput,
  validateUpdateFilmInput,
  type CreateFilmDto,
  type UpdateFilmDto,
} from './dto/film.dto.js';

const FILM_INCLUDE = {
  diaryEntries: {
    orderBy: [{ tanggalTonton: 'desc' as const }, { id: 'desc' as const }],
  },
};

@Injectable()
export class FilmService {
  private readonly logger = new Logger(FilmService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly tmdb: TmdbService,
  ) {}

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

  async create(rawBody: unknown) {
    const data: CreateFilmDto = validateCreateFilmInput(rawBody);

    // Cek apakah film yang sama (judul + tahun) sudah ada di katalog agar tidak duplikat
    const existingFilm = await this.prisma.film.findFirst({
      where: {
        judul: { equals: data.judul, mode: 'insensitive' },
        tahun: data.tahun,
      },
      include: FILM_INCLUDE,
    });

    if (existingFilm) {
      if (data.status === 'WATCHED') {
        const isRewatch =
          data.rewatch !== undefined
            ? data.rewatch
            : existingFilm.diaryEntries.length > 0;

        await this.prisma.diaryEntry.create({
          data: {
            filmId: existingFilm.id,
            tanggalTonton: data.tanggalTonton ?? new Date(),
            rating: data.rating,
            ulasan: data.ulasan ?? null,
            rewatch: isRewatch,
          },
        });

        const latest = await this.prisma.diaryEntry.findFirst({
          where: { filmId: existingFilm.id },
          orderBy: [{ tanggalTonton: 'desc' }, { id: 'desc' }],
        });

        return this.prisma.film.update({
          where: { id: existingFilm.id },
          data: {
            status: 'WATCHED',
            rating: latest?.rating ?? data.rating,
            tanggalTonton: latest?.tanggalTonton ?? data.tanggalTonton,
            ulasan: latest?.ulasan ?? data.ulasan ?? null,
            favorit: data.favorit || existingFilm.favorit,
          },
          include: FILM_INCLUDE,
        });
      }

      return existingFilm;
    }

    const posterUrl =
      data.posterUrl ?? (await this.tmdb.fetchPoster(data.judul, data.tahun));

    return this.prisma.film.create({
      data: {
        judul: data.judul,
        sutradara: data.sutradara,
        tahun: data.tahun,
        genre: data.genre,
        rating: data.rating,
        posterUrl,
        status: data.status,
        ulasan: data.ulasan ?? null,
        tanggalTonton: data.tanggalTonton ?? null,
        favorit: data.favorit,
        ...(data.status === 'WATCHED'
          ? {
              diaryEntries: {
                create: {
                  tanggalTonton: data.tanggalTonton ?? new Date(),
                  rating: data.rating,
                  ulasan: data.ulasan ?? null,
                  rewatch: Boolean(data.rewatch),
                },
              },
            }
          : {}),
      },
      include: FILM_INCLUDE,
    });
  }

  async update(id: number, rawBody: unknown) {
    const data: UpdateFilmDto = validateUpdateFilmInput(rawBody);
    const existing = await this.findOne(id);
    const updatePayload: Record<string, unknown> = { ...data };

    const nextJudul = data.judul ?? existing.judul;
    const nextTahun = data.tahun ?? existing.tahun;

    if (
      data.posterUrl === undefined &&
      (data.judul !== undefined ||
        data.tahun !== undefined ||
        !existing.posterUrl)
    ) {
      const fetched = await this.tmdb.fetchPoster(nextJudul, nextTahun);
      if (fetched) {
        updatePayload.posterUrl = fetched;
      }
    }

    if (data.status === 'WATCHLIST') {
      updatePayload.favorit = false;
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
    const BATCH_SIZE = 3;
    for (let i = 0; i < tanpaPoster.length; i += BATCH_SIZE) {
      const batch = tanpaPoster.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async (film) => {
          const poster = await this.tmdb.fetchPoster(film.judul, film.tahun);
          if (!poster) return false;
          await this.prisma.film.update({
            where: { id: film.id },
            data: { posterUrl: poster },
          });
          return true;
        }),
      );
      diperbarui += results.filter(Boolean).length;
    }

    this.logger.log(
      `Sinkronisasi poster TMDB selesai: ${diperbarui}/${tanpaPoster.length} diperbarui.`,
    );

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
