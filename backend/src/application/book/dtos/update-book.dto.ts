import { IsString, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { Format } from '../../../domain/book/enums/format.enum';

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsEnum(Format)
  format?: Format;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsString()
  publicationDate?: string;
}
