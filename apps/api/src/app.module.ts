import { Module } from '@nestjs/common';
import { WorkLogsModule } from './work-logs/work-logs.module';

@Module({
  imports: [WorkLogsModule],
})
export class AppModule {}
