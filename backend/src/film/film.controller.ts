import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { FilmService, type FilmData } from './film.service.js';

@Controller('film')
export class FilmController {
  constructor(private readonly filmService: FilmService) {}

  @Get()
  findAll(@Query('status') status?: string) {
    return this.filmService.findAll(status);
  }

  @Get('statistik')
  statistik() {
    return this.filmService.statistik();
  }

  @Post('sync-poster')
  syncPosters() {
    return this.filmService.syncPostersFromTmdb();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.filmService.findOne(id);
  }

  @Post()
  create(@Body() body: FilmData) {
    return this.filmService.create(body);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: Partial<FilmData>) {
    return this.filmService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.filmService.remove(id);
  }
}
