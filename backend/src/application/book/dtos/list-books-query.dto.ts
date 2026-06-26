import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsIn, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { BookStatus } from '../../../domain/book/enums/book-status.enum';
import { Format } from '../../../domain/book/enums/format.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';

export class ListBooksQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Número de página.' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @ApiPropertyOptional({ example: 10, description: 'Cantidad de libros por página.' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @ApiPropertyOptional({ example: 'Laura Pérez' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiPropertyOptional({ example: 'Ficción' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minPrice?: number;

  @ApiPropertyOptional({ example: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  @ApiPropertyOptional({ example: 'mapa del tiempo' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: BookStatus, example: BookStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @ApiPropertyOptional({ enum: Format, example: Format.PAPERBACK })
  @IsOptional()
  @IsEnum(Format)
  format?: Format;

  @ApiPropertyOptional({ enum: StockType, example: StockType.PHYSICAL })
  @IsOptional()
  @IsEnum(StockType)
  stockType?: StockType;

  @ApiPropertyOptional({ example: 'createdAt' })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], example: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}
