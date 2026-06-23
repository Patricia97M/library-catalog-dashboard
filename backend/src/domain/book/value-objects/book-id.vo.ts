import { randomUUID } from 'crypto';
import { DomainError } from '../../shared/errors/domain-error';

export class InvalidBookIdError extends DomainError {
  public readonly code = 'INVALID_BOOK_ID';
  public readonly statusCode = 400;

  constructor(value: string) {
    super(`Invalid BookId format: ${value}`);
  }
}

export class BookId {
  private constructor(private readonly value: string) {
    Object.freeze(this);
  }

  static generate(): BookId {
    return new BookId(randomUUID());
  }

  static fromString(value: string): BookId {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(value)) {
      throw new InvalidBookIdError(value);
    }
    return new BookId(value);
  }

  equals(other: BookId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
