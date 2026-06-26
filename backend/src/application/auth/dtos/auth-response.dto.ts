import { ApiProperty } from '@nestjs/swagger';

export class AuthUserDto {
  @ApiProperty({ example: 'c9f5b1e8-8fd3-4e3d-8a3c-4d8e0ec2b5d1' })
  id!: string;

  @ApiProperty({ example: 'admin@library.com' })
  email!: string;

  @ApiProperty({ example: 'ADMIN' })
  role!: string;
}

export class AuthResponseDto {
  @ApiProperty({
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjOWY1YjFlOC04ZmQzLTRlM2QtOGEzYy00ZDhlMGVjMmI1ZDEifQ.signature',
    description: 'JWT de acceso para usar en las rutas protegidas.',
  })
  token!: string;

  @ApiProperty({ type: () => AuthUserDto })
  user!: AuthUserDto;
}
