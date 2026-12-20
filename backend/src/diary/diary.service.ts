import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  validateCreateDiaryInput,
  validateUpdateDiaryInput,
} from './dto/diary.dto.js';

@Injectable()
export class DiaryService {
  private readonly logger = new Logger(DiaryService.name);

  constructor(private readonly prisma: PrismaService) {}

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
      include: { film: true },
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

  async create(rawBody: unknown) {
    const dto = validateCreateDiaryInput(rawBody);

    const film = await this.prisma.film.findUnique({
      where: { id: dto.filmId },
    });
    if (!film) {
      throw new NotFoundException(
        `Film dengan id ${dto.filmId} tidak ditemukan`,
      );
    }

    const existingCount = await this.prisma.diaryEntry.count({
      where: { filmId: dto.filmId },
    });

    const rewatch =
      dto.rewatch !== undefined ? dto.rewatch : existingCount > 0;

    const created = await this.prisma.diaryEntry.create({
      data: {
        filmId: dto.filmId,
        tanggalTonton: dto.tanggalTonton,
        rating: dto.rating,
        ulasan: dto.ulasan,
        rewatch,
      },
    });

    await this.syncFilmSummary(dto.filmId);
    this.logger.log(
      `DiaryEntry #${created.id} dibuat untuk film #${dto.filmId} (rewatch=${rewatch}).`,
    );

    return this.prisma.diaryEntry.findUnique({
      where: { id: created.id },
      include: { film: true },
    });
  }

  async update(id: number, rawBody: unknown) {
    const dto = validateUpdateDiaryInput(rawBody);
    const existing = await this.findOne(id);

    await this.prisma.diaryEntry.update({
      where: { id },
      data: dto,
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
