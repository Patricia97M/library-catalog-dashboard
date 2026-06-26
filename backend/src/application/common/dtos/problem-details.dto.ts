import { ApiProperty } from '@nestjs/swagger';

export class ProblemDetailsDto {
  @ApiProperty({
    example: 'https://api.libros.example.com/errors/book_not_found',
  })
  type!: string;

  @ApiProperty({ example: 'Book not found' })
  title!: string;

  @ApiProperty({
    description:
      'HTTP status code returned by the endpoint. Each response documents its own status.',
  })
  status!: number;

  @ApiProperty({ example: 'Book not found' })
  detail!: string;

  @ApiProperty({ example: '/books/c9f5b1e8-8fd3-4e3d-8a3c-4d8e0ec2b5d1' })
  instance!: string;

  @ApiProperty({ example: '2026-06-25T18:45:38.000Z' })
  timestamp!: string;
}
