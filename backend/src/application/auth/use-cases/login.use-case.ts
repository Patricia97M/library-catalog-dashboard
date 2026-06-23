import { Email } from '../../../domain/user/value-objects/email.vo';
import { InvalidCredentialsError } from '../../../domain/user/entities/user.entity';
import { PasswordHasher } from '../../../domain/user/services/password-hasher.interface';
import { UserRepository } from '../../../domain/user/ports/user-repository.interface';
import { TokenService } from '../../../domain/user/services/token-service.interface';
import type { LoginDto } from '../dtos/login.dto';
import type { AuthResponseDto } from '../dtos/auth-response.dto';

export function loginUseCase(
  userRepository: UserRepository,
  passwordHasher: PasswordHasher,
  tokenService: TokenService,
): (dto: LoginDto) => Promise<AuthResponseDto> {
  return async (dto) => {
    const email = Email.create(dto.email);
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    const isValid = await user.verifyPassword(dto.password, passwordHasher);

    if (!isValid) {
      throw new InvalidCredentialsError();
    }

    const token = tokenService.sign({
      sub: user.getId().toString(),
      email: user.getEmail().toString(),
      role: user.getRole(),
    });

    return {
      token,
      user: {
        id: user.getId().toString(),
        email: user.getEmail().toString(),
        role: user.getRole(),
      },
    };
  };
}
