import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Length } from 'class-validator';

export class UpdateStockDto {
  @ApiProperty({ example: 5, description: 'Cambio neto en el stock.' })
  @IsInt()
  delta!: number;

  @ApiPropertyOptional({
    example: 'Ajuste por inventario físico',
    description: 'Motivo opcional para dejar trazabilidad del cambio.',
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  reason?: string;
}
