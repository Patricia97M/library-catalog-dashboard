import { Controller, Get, UseGuards, Inject, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import type { DashboardKPIsDto } from '../../../application/dashboard/dtos/dashboard-kpis.dto';
import type { KPIFilters } from '../../../domain/analytics/ports/analytics-repository.interface';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(
    @Inject('getKPIsUseCase')
    private readonly getKPIsHandler: (
      filters?: KPIFilters,
    ) => Promise<DashboardKPIsDto>,
  ) {}

  @Get('kpis')
  @ApiOperation({ summary: 'Get dashboard KPIs' })
  @ApiQuery({ name: 'author', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'priceMin', required: false, type: Number })
  @ApiQuery({ name: 'priceMax', required: false, type: Number })
  async getKPIs(
    @Query('author') author?: string,
    @Query('category') category?: string,
    @Query('priceMin') priceMin?: number,
    @Query('priceMax') priceMax?: number,
  ): Promise<DashboardKPIsDto> {
    const filters: KPIFilters = {};
    if (author) filters.author = author;
    if (category) filters.category = category;
    if (priceMin !== undefined) filters.priceMin = Number(priceMin);
    if (priceMax !== undefined) filters.priceMax = Number(priceMax);

    const hasFilters = Object.keys(filters).length > 0;
    return this.getKPIsHandler(hasFilters ? filters : undefined);
  }
}
