import { DomainError } from '../../shared/errors/domain-error';

export class InvalidPriceError extends DomainError {
  public readonly code = 'INVALID_PRICE';
  public readonly statusCode = 400;

  constructor(message: string) {
    super(message);
  }
}

export class Price {
  private constructor(private readonly value: number) {
    Object.freeze(this);
  }

  static create(value: number, maxPrice?: number): Price {
    if (typeof value !== 'number' || isNaN(value)) {
      throw new InvalidPriceError('Price must be a valid number');
    }
    if (value <= 0) {
      throw new InvalidPriceError('Price must be greater than 0');
    }
    if (maxPrice !== undefined && value > maxPrice) {
      throw new InvalidPriceError(`Price must not exceed ${maxPrice}`);
    }
    return new Price(value);
  }

  getValue(): number {
    return this.value;
  }

  equals(other: Price): boolean {
    return this.value === other.value;
  }
}
