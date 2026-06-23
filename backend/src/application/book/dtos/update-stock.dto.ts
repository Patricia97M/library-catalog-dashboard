import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateStockDto {
  @IsNumber()
  delta!: number;

  @IsOptional()
  @IsString()
  reason?: string;
}
