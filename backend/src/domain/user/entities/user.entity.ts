import { DomainError } from '../../shared/errors/domain-error';
import { UserId } from '../value-objects/user-id.vo';
import { Email } from '../value-objects/email.vo';
import { Role } from '../enums/role.enum';
import { PasswordHasher } from '../services/password-hasher.interface';

export class InvalidCredentialsError extends DomainError {
  public readonly code = 'INVALID_CREDENTIALS';
  public readonly statusCode = 401;

  constructor() {
    super('Invalid email or password');
  }
}

export class EmailAlreadyRegisteredError extends DomainError {
  public readonly code = 'EMAIL_ALREADY_REGISTERED';
  public readonly statusCode = 409;

  constructor() {
    super('Email is already registered');
  }
}

export class User {
  private constructor(
    private readonly id: UserId,
    private readonly email: Email,
    private passwordHash: string,
    private readonly role: Role,
    private readonly createdAt: Date,
  ) {}

  static create(email: string, passwordHash: string): User {
    return new User(
      UserId.generate(),
      Email.create(email),
      passwordHash,
      Role.ADMIN,
      new Date(),
    );
  }

  async verifyPassword(
    plainPassword: string,
    hasher: PasswordHasher,
  ): Promise<boolean> {
    return hasher.compare(plainPassword, this.passwordHash);
  }

  getId(): UserId {
    return this.id;
  }

  getEmail(): Email {
    return this.email;
  }

  getPasswordHash(): string {
    return this.passwordHash;
  }

  getRole(): Role {
    return this.role;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }
}
