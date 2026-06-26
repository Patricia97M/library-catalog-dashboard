import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'admin@library.com',
    description: 'Email registrado del usuario.',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Admin1234',
    description: 'Contraseña del usuario.',
  })
  @IsString()
  password!: string;
}
