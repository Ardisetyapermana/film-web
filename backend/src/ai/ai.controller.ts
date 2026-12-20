import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiAuthGuard } from '../auth/api-auth.guard.js';
import { AiService } from './ai.service.js';
import { validateEkstrakFilmInput } from './dto/ekstrak-film.dto.js';
import { validateRekomendasiInput } from './dto/rekomendasi-film.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('ekstrak-film')
  @UseGuards(ApiAuthGuard)
  @HttpCode(HttpStatus.OK)
  async ekstrakFilm(@Body() body: unknown) {
    const dto = validateEkstrakFilmInput(body);
    return this.aiService.ekstrakFilm(dto.teks);
  }

  @Post('rekomendasi')
  @UseGuards(ApiAuthGuard)
  @HttpCode(HttpStatus.OK)
  async rekomendasiFilm(@Body() body: unknown) {
    const dto = validateRekomendasiInput(body);
    return this.aiService.rekomendasiFilm(dto.preferensi);
  }
}
