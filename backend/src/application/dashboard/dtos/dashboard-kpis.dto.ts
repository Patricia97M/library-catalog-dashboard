import { ApiProperty } from '@nestjs/swagger';

export class CategoryDistributionDto {
  @ApiProperty({ example: 'Ficción' })
  category!: string;

  @ApiProperty({ example: 12 })
  count!: number;

  @ApiProperty({ example: 34.3 })
  percentage!: number;
}

export class FormatVsStockDto {
  @ApiProperty({ example: 'Tapa Dura' })
  format!: string;

  @ApiProperty({ example: 128 })
  totalStock!: number;
}

export class AgeDistributionDto {
  @ApiProperty({ example: 2018 })
  year!: number;

  @ApiProperty({ example: 7 })
  count!: number;
}

export class AlertIndexDto {
  @ApiProperty({ example: 4 })
  lowStock!: number;

  @ApiProperty({ example: 2 })
  outOfStock!: number;

  @ApiProperty({ example: 6 })
  total!: number;
}

export class DashboardKPIsDto {
  @ApiProperty({ example: 15420.5 })
  totalInventoryValue!: number;

  @ApiProperty({ type: () => AlertIndexDto })
  alertIndex!: AlertIndexDto;

  @ApiProperty({ type: () => [CategoryDistributionDto] })
  categoryDistribution!: CategoryDistributionDto[];

  @ApiProperty({ type: () => [FormatVsStockDto] })
  formatVsStock!: FormatVsStockDto[];

  @ApiProperty({ type: () => [AgeDistributionDto] })
  ageDistribution!: AgeDistributionDto[];
}
