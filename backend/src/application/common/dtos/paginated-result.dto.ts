import { ApiProperty } from '@nestjs/swagger';
import { BookResponseDto } from '../../book/dtos/book-response.dto';

export class PaginatedMetaDto {
  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;
}

export class PaginatedBooksResponseDto {
  @ApiProperty({ type: () => [BookResponseDto] })
  data!: BookResponseDto[];

  @ApiProperty({ type: () => PaginatedMetaDto })
  meta!: PaginatedMetaDto;
}
