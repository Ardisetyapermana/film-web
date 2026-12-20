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
import { DiaryService } from './diary.service.js';

@Controller('diary')
export class DiaryController {
  constructor(private readonly diaryService: DiaryService) {}

  @Get()
  findAll(@Query('filmId') filmId?: string) {
    const parsed = filmId ? Number(filmId) : undefined;
    return this.diaryService.findAll(
      parsed && Number.isInteger(parsed) ? parsed : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.diaryService.findOne(id);
  }

  @Post()
  @UseGuards(ApiAuthGuard)
  create(@Body() body: unknown) {
    return this.diaryService.create(body);
  }

  @Patch(':id')
  @UseGuards(ApiAuthGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    return this.diaryService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(ApiAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.diaryService.remove(id);
  }
}
