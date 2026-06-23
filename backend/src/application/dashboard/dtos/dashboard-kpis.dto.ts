export interface CategoryDistributionDto {
  category: string;
  count: number;
  percentage: number;
}

export interface FormatVsStockDto {
  format: string;
  totalStock: number;
}

export interface AgeDistributionDto {
  year: number;
  count: number;
}

export interface AlertIndexDto {
  lowStock: number;
  outOfStock: number;
  total: number;
}

export interface DashboardKPIsDto {
  totalInventoryValue: number;
  alertIndex: AlertIndexDto;
  categoryDistribution: CategoryDistributionDto[];
  formatVsStock: FormatVsStockDto[];
  ageDistribution: AgeDistributionDto[];
}
