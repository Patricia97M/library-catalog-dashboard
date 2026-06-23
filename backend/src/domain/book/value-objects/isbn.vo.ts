import { DomainError } from '../../shared/errors/domain-error';

export class InvalidISBNError extends DomainError {
  public readonly code = 'INVALID_ISBN';
  public readonly statusCode = 400;

  constructor(message: string) {
    super(message);
  }
}

export class ISBN {
  private constructor(private readonly value: string) {
    Object.freeze(this);
  }

  static create(value: string): ISBN {
    const cleaned = value.replace(/[-\s]/g, '');
    if (!/^\d{13}$/.test(cleaned)) {
      throw new InvalidISBNError('ISBN must contain exactly 13 digits');
    }
    if (!ISBN.validateChecksum(cleaned)) {
      throw new InvalidISBNError('Invalid ISBN-13 checksum');
    }
    return new ISBN(cleaned);
  }

  private static validateChecksum(digits: string): boolean {
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(digits[i], 10) * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === parseInt(digits[12], 10);
  }

  equals(other: ISBN): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
