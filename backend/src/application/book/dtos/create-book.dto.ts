import { IsString, IsEnum, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { Format } from '../../../domain/book/enums/format.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';

export class CreateBookDto {
  @IsString()
  title!: string;

  @IsString()
  author!: string;

  @IsString()
  isbn!: string;

  @IsString()
  category!: string;

  @IsEnum(Format)
  format!: Format;

  @IsEnum(StockType)
  stockType!: StockType;

  @IsNumber()
  @Min(0.01)
  price!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @IsDateString()
  publicationDate!: string;
}
