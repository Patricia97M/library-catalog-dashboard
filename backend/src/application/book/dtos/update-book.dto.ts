import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsDateString,
  Min,
  Length,
} from 'class-validator';
import { Format } from '../../../domain/book/enums/format.enum';

export class UpdateBookDto {
  @ApiPropertyOptional({ example: 'El mapa del tiempo' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  title?: string;

  @ApiPropertyOptional({ example: 'Laura Pérez' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  author?: string;

  @ApiPropertyOptional({ example: 'Ficción' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  category?: string;

  @ApiPropertyOptional({ enum: Format, example: Format.PAPERBACK })
  @IsOptional()
  @IsEnum(Format)
  format?: Format;

  @ApiPropertyOptional({ example: 19.99 })
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  price?: number;

  @ApiPropertyOptional({ example: '2022-08-15' })
  @IsOptional()
  @IsDateString()
  publicationDate?: string;
}
