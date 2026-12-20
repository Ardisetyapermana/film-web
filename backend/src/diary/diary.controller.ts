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
import {
  DiaryService,
  type CreateDiaryData,
  type UpdateDiaryData,
} from './diary.service.js';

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
  create(@Body() body: CreateDiaryData) {
    return this.diaryService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateDiaryData,
  ) {
    return this.diaryService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.diaryService.remove(id);
  }
}
