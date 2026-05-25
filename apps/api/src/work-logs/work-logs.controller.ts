import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CreateWorkLogDto, UpdateWorkLogDto } from './dto';
import { WorkLogsService } from './work-logs.service';

@Controller()
export class WorkLogsController {
  constructor(private readonly service: WorkLogsService) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  @Get('work-types')
  getWorkTypes() {
    return this.service.getWorkTypes();
  }

  @Get('users')
  getUsers() {
    return this.service.getUsers();
  }

  @Get('work-logs')
  getWorkLogs(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('sort') sort: 'asc' | 'desc' = 'desc',
  ) {
    return this.service.getWorkLogs({ dateFrom, dateTo, sort });
  }

  @Post('work-logs')
  createWorkLog(@Body() dto: CreateWorkLogDto) {
    return this.service.createWorkLog(dto);
  }

  @Patch('work-logs/:id')
  updateWorkLog(@Param('id') id: string, @Body() dto: UpdateWorkLogDto) {
    return this.service.updateWorkLog(Number(id), dto);
  }

  @Delete('work-logs/:id')
  deleteWorkLog(@Param('id') id: string) {
    return this.service.deleteWorkLog(Number(id));
  }
}
