import { Module } from '@nestjs/common';
import { BookModule } from './infrastructure/modules/book.module';
import { AuthModule } from './infrastructure/modules/auth.module';
import { DashboardModule } from './infrastructure/modules/dashboard.module';

@Module({
  imports: [BookModule, AuthModule, DashboardModule],
})
export class AppModule {}
