import { Email } from '../../../domain/user/value-objects/email.vo';
import {
  User,
  EmailAlreadyRegisteredError,
} from '../../../domain/user/entities/user.entity';
import { PasswordHasher } from '../../../domain/user/services/password-hasher.interface';
import { UserRepository } from '../../../domain/user/ports/user-repository.interface';
import { TokenService } from '../../../domain/user/services/token-service.interface';
import type { RegisterDto } from '../dtos/register.dto';
import type { AuthResponseDto } from '../dtos/auth-response.dto';

export function registerUseCase(
  userRepository: UserRepository,
  passwordHasher: PasswordHasher,
  tokenService: TokenService,
): (dto: RegisterDto) => Promise<AuthResponseDto> {
  return async (dto) => {
    const email = Email.create(dto.email);
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new EmailAlreadyRegisteredError();
    }

    const passwordHash = await passwordHasher.hash(dto.password);
    const user = User.create(dto.email, passwordHash);

    await userRepository.save(user);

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
