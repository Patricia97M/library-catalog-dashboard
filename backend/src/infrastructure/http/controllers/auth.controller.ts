import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { RegisterDto } from '../../../application/auth/dtos/register.dto';
import { LoginDto } from '../../../application/auth/dtos/login.dto';
import type { AuthResponseDto } from '../../../application/auth/dtos/auth-response.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject('registerUseCase')
    private readonly registerHandler: (
      dto: RegisterDto,
    ) => Promise<AuthResponseDto>,
    @Inject('loginUseCase')
    private readonly loginHandler: (dto: LoginDto) => Promise<AuthResponseDto>,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new admin user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User registered' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.registerHandler(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login and get JWT token' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.loginHandler(dto);
  }
}
