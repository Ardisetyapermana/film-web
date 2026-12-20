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
  UseGuards,
} from '@nestjs/common';
import { ApiAuthGuard } from '../auth/api-auth.guard.js';
import { FilmService } from './film.service.js';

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
  @UseGuards(ApiAuthGuard)
  syncPosters() {
    return this.filmService.syncPostersFromTmdb();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.filmService.findOne(id);
  }

  @Post()
  @UseGuards(ApiAuthGuard)
  create(@Body() body: unknown) {
    return this.filmService.create(body);
  }

  @Patch(':id')
  @UseGuards(ApiAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    return this.filmService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(ApiAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.filmService.remove(id);
  }
}
