import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UserRepository } from '../../domain/user/ports/user-repository.interface';
import { PasswordHasher } from '../../domain/user/services/password-hasher.interface';
import { TokenService } from '../../domain/user/services/token-service.interface';
import { InMemoryUserRepository } from '../persistence/in-memory/in-memory-user.repository';
import { BcryptPasswordHasher } from '../auth/bcrypt-password-hasher.service';
import { JwtTokenService } from '../auth/jwt-token.service';
import { registerUseCase } from '../../application/auth/use-cases/register.use-case';
import { loginUseCase } from '../../application/auth/use-cases/login.use-case';
import { AuthController } from '../http/controllers/auth.controller';
import { JwtAuthGuard } from '../http/guards/jwt-auth.guard';
import { AdminGuard } from '../http/guards/admin.guard';

const userRepositoryProvider = {
  provide: 'UserRepository',
  useClass: InMemoryUserRepository,
};
const passwordHasherProvider = {
  provide: 'PasswordHasher',
  useClass: BcryptPasswordHasher,
};
const tokenServiceProvider = {
  provide: 'TokenService',
  useClass: JwtTokenService,
};
const registerUseCaseProvider = {
  provide: 'registerUseCase',
  useFactory: (
    repo: UserRepository,
    hasher: PasswordHasher,
    token: TokenService,
  ) => registerUseCase(repo, hasher, token),
  inject: ['UserRepository', 'PasswordHasher', 'TokenService'],
};
const loginUseCaseProvider = {
  provide: 'loginUseCase',
  useFactory: (
    repo: UserRepository,
    hasher: PasswordHasher,
    token: TokenService,
  ) => loginUseCase(repo, hasher, token),
  inject: ['UserRepository', 'PasswordHasher', 'TokenService'],
};

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'dev-secret-change-in-production',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    userRepositoryProvider,
    passwordHasherProvider,
    tokenServiceProvider,
    JwtTokenService,
    registerUseCaseProvider,
    loginUseCaseProvider,
    JwtAuthGuard,
    AdminGuard,
  ],
  exports: [
    'UserRepository',
    'PasswordHasher',
    'TokenService',
    JwtTokenService,
    JwtAuthGuard,
    AdminGuard,
  ],
})
export class AuthModule {}
