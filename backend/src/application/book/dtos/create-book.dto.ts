import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  Length,
} from 'class-validator';
import { Format } from '../../../domain/book/enums/format.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';
import { IsISBN13 } from '../validators/isbn-13.validator';

export class CreateBookDto {
  @ApiProperty({ example: 'El mapa del tiempo' })
  @IsString()
  @Length(1, 255)
  title!: string;

  @ApiProperty({ example: 'Laura Pérez' })
  @IsString()
  @Length(1, 255)
  author!: string;

  @ApiProperty({ example: '9780306406157', description: 'ISBN-13 válido.' })
  @IsString()
  @IsISBN13({ message: 'isbn must be a valid ISBN-13' })
  isbn!: string;

  @ApiProperty({ example: 'Ficción' })
  @IsString()
  @Length(1, 100)
  category!: string;

  @ApiProperty({ example: 'PAPERBACK', enum: Format })
  @IsEnum(Format)
  format!: Format;

  @ApiProperty({ example: 'PHYSICAL', enum: StockType })
  @IsEnum(StockType)
  stockType!: StockType;

  @ApiProperty({ example: 19.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  price!: number;

  @ApiProperty({ example: 12, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: '2022-08-15' })
  @IsDateString()
  publicationDate!: string;
}
