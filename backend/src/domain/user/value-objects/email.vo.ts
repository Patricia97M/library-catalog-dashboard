import { DomainError } from '../../shared/errors/domain-error';

export class InvalidEmailError extends DomainError {
  public readonly code = 'INVALID_EMAIL';
  public readonly statusCode = 400;

  constructor(value: string) {
    super(`Invalid email format: ${value}`);
  }
}

export class Email {
  private constructor(private readonly value: string) {
    Object.freeze(this);
  }

  static create(value: string): Email {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      throw new InvalidEmailError(value);
    }
    return new Email(value.toLowerCase());
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
