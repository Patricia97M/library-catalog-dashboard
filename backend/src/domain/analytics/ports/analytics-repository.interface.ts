export interface CategoryDistribution {
  category: string;
  count: number;
  percentage: number;
}

export interface FormatVsStock {
  format: string;
  totalStock: number;
}

export interface AgeDistribution {
  year: number;
  count: number;
}

export interface DashboardKPIs {
  totalInventoryValue: number;
  alertIndex: {
    lowStock: number;
    outOfStock: number;
    total: number;
  };
  categoryDistribution: CategoryDistribution[];
  formatVsStock: FormatVsStock[];
  ageDistribution: AgeDistribution[];
}

export interface KPIFilters {
  author?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
}

export interface AnalyticsRepository {
  getKPIs(filters?: KPIFilters): Promise<DashboardKPIs>;
}
