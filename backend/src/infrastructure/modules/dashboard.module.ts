import { Module } from '@nestjs/common';
import { BookRepository } from '../../domain/book/ports/book-repository.interface';
import { InMemoryAnalyticsRepository } from '../persistence/in-memory/in-memory-analytics.repository';
import { getKPIsUseCase } from '../../application/dashboard/use-cases/get-kpis.use-case';
import { DashboardController } from '../http/controllers/dashboard.controller';
import { BookModule } from './book.module';
import { AuthModule } from './auth.module';

const analyticsRepositoryProvider = {
  provide: 'AnalyticsRepository',
  useFactory: (bookRepository: BookRepository) =>
    new InMemoryAnalyticsRepository(bookRepository),
  inject: ['BookRepository'],
};
const getKPIsUseCaseProvider = {
  provide: 'getKPIsUseCase',
  useFactory: (repo: InMemoryAnalyticsRepository) => getKPIsUseCase(repo),
  inject: ['AnalyticsRepository'],
};

@Module({
  imports: [BookModule, AuthModule],
  controllers: [DashboardController],
  providers: [analyticsRepositoryProvider, getKPIsUseCaseProvider],
})
export class DashboardModule {}
