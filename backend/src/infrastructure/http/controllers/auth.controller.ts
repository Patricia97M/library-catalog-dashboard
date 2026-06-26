import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiCreatedResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { RegisterDto } from '../../../application/auth/dtos/register.dto';
import { LoginDto } from '../../../application/auth/dtos/login.dto';
import { AuthResponseDto } from '../../../application/auth/dtos/auth-response.dto';
import { ProblemDetailsDto } from '../../../application/common/dtos/problem-details.dto';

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
  @ApiCreatedResponse({ type: AuthResponseDto, description: 'User registered' })
  @ApiBadRequestResponse({ type: ProblemDetailsDto, description: 'Validation error' })
  @ApiConflictResponse({ type: ProblemDetailsDto, description: 'Email already registered' })
  async register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.registerHandler(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login and get JWT token' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ type: AuthResponseDto, description: 'Login successful' })
  @ApiBadRequestResponse({ type: ProblemDetailsDto, description: 'Validation error' })
  @ApiUnauthorizedResponse({ type: ProblemDetailsDto, description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.loginHandler(dto);
  }
}
