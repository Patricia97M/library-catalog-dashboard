import { ApiProperty } from '@nestjs/swagger';
import { BookStatus } from '../../../domain/book/enums/book-status.enum';
import { Format } from '../../../domain/book/enums/format.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';
import { StockMovementResponseDto } from './stock-movement-response.dto';

export class BookResponseDto {
  @ApiProperty({ example: 'c9f5b1e8-8fd3-4e3d-8a3c-4d8e0ec2b5d1' })
  id!: string;

  @ApiProperty({ example: 'El mapa del tiempo' })
  title!: string;

  @ApiProperty({ example: 'Laura Pérez' })
  author!: string;

  @ApiProperty({ example: '9780306406157' })
  isbn!: string;

  @ApiProperty({ example: 'Ficción' })
  category!: string;

  @ApiProperty({ enum: Format, example: Format.PAPERBACK })
  format!: Format;

  @ApiProperty({ enum: StockType, example: StockType.PHYSICAL })
  stockType!: StockType;

  @ApiProperty({ example: 19.99 })
  price!: number;

  @ApiProperty({ example: 12, nullable: true })
  stock!: number | null;

  @ApiProperty({ enum: BookStatus, example: BookStatus.AVAILABLE })
  status!: BookStatus;

  @ApiProperty({ example: '2022-08-15T00:00:00.000Z' })
  publicationDate!: string;

  @ApiProperty({ example: '2026-06-25T18:45:38.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-06-25T18:45:38.000Z' })
  updatedAt!: string;

  @ApiProperty({
    type: () => [StockMovementResponseDto],
    required: false,
    description: 'Historial reciente de movimientos de stock.',
  })
  recentMovements?: StockMovementResponseDto[];
}
