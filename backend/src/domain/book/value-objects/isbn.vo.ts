import { DomainError } from '../../shared/errors/domain-error';

export function normalizeIsbn13(value: string): string {
  return value.replace(/[-\s]/g, '');
}

export function isValidIsbn13(value: string): boolean {
  const cleaned = normalizeIsbn13(value);

  if (!/^\d{13}$/.test(cleaned)) {
    return false;
  }

  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    sum += Number(cleaned[i]) * (i % 2 === 0 ? 1 : 3);
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === Number(cleaned[12]);
}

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
    const cleaned = normalizeIsbn13(value);

    if (!/^\d{13}$/.test(cleaned)) {
      throw new InvalidISBNError('ISBN must contain exactly 13 digits');
    }

    if (!isValidIsbn13(cleaned)) {
      throw new InvalidISBNError('Invalid ISBN-13 checksum');
    }

    return new ISBN(cleaned);
  }

  equals(other: ISBN): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
