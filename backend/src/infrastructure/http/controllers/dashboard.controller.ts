import { Controller, Get, UseGuards, Inject, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { DashboardKPIsDto } from '../../../application/dashboard/dtos/dashboard-kpis.dto';
import { ProblemDetailsDto } from '../../../application/common/dtos/problem-details.dto';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(
    @Inject('getKPIsUseCase')
    private readonly getKPIsHandler: (
      author?: string,
      category?: string,
      priceMin?: number,
      priceMax?: number,
    ) => Promise<DashboardKPIsDto>,
  ) {}

  @Get('kpis')
  @ApiOperation({ summary: 'Get dashboard KPIs' })
  @ApiQuery({ name: 'author', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'priceMin', required: false, type: Number })
  @ApiQuery({ name: 'priceMax', required: false, type: Number })
  @ApiOkResponse({ type: DashboardKPIsDto })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto })
  @ApiForbiddenResponse({ type: ProblemDetailsDto })
  async getKPIs(
    @Query('author') author?: string,
    @Query('category') category?: string,
    @Query('priceMin') priceMin?: number,
    @Query('priceMax') priceMax?: number,
  ): Promise<DashboardKPIsDto> {
    return this.getKPIsHandler(author, category, priceMin, priceMax);
  }
}
