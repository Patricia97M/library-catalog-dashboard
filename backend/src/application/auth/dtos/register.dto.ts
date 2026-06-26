import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'admin@library.com',
    description: 'Email del usuario administrador.',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Admin1234',
    minLength: 8,
    maxLength: 100,
    description:
      'Contraseña con al menos una mayúscula, una minúscula y un número.',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      'password must contain at least one uppercase letter, one lowercase letter and one number',
  })
  password!: string;
}
