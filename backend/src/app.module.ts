import { Module } from '@nestjs/common';
import { BookModule } from './infrastructure/modules/book.module';
import { AuthModule } from './infrastructure/modules/auth.module';
import { DashboardModule } from './infrastructure/modules/dashboard.module';
import { DemoDataSeederService } from './infrastructure/seed/demo-data.seeder';

@Module({
  imports: [BookModule, AuthModule, DashboardModule],
  providers: [DemoDataSeederService],
})
export class AppModule {}
