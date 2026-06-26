import { ApiProperty } from '@nestjs/swagger';

export class StockMovementResponseDto {
  @ApiProperty({ example: '4ef5d4d0-9f0e-4b5a-9f2a-9f6b2f0d5a7a' })
  id!: string;

  @ApiProperty({ example: 'c9f5b1e8-8fd3-4e3d-8a3c-4d8e0ec2b5d1' })
  bookId!: string;

  @ApiProperty({ example: 5, description: 'Cambio aplicado al stock.' })
  delta!: number;

  @ApiProperty({ example: 12, nullable: true })
  previousStock!: number | null;

  @ApiProperty({ example: 17, nullable: true })
  newStock!: number | null;

  @ApiProperty({
    example: 'Ajuste por inventario físico',
    nullable: true,
  })
  reason!: string | null;

  @ApiProperty({ example: '2026-06-25T18:45:38.000Z' })
  createdAt!: string;
}
