import {
  AnalyticsRepository,
  KPIFilters,
} from '../../../domain/analytics/ports/analytics-repository.interface';
import type { DashboardKPIsDto } from '../dtos/dashboard-kpis.dto';

export function getKPIsUseCase(
  analyticsRepository: AnalyticsRepository,
): (filters?: KPIFilters) => Promise<DashboardKPIsDto> {
  return async (filters) => {
    return analyticsRepository.getKPIs(filters);
  };
}
