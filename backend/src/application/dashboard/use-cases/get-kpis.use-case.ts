import {
  AnalyticsRepository,
  KPIFilters,
} from '../../../domain/analytics/ports/analytics-repository.interface';
import type { DashboardKPIsDto } from '../dtos/dashboard-kpis.dto';

export function getKPIsUseCase(
  analyticsRepository: AnalyticsRepository,
): (
  author?: string,
  category?: string,
  priceMin?: number,
  priceMax?: number,
) => Promise<DashboardKPIsDto> {
  return async (author, category, priceMin, priceMax) => {
    const filters: KPIFilters = {};
    if (author) filters.author = author;
    if (category) filters.category = category;
    if (priceMin !== undefined) filters.priceMin = priceMin;
    if (priceMax !== undefined) filters.priceMax = priceMax;

    const hasFilters = Object.keys(filters).length > 0;
    return analyticsRepository.getKPIs(hasFilters ? filters : undefined);
  };
}
