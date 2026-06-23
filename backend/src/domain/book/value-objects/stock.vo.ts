import { DomainError } from '../../shared/errors/domain-error';
import { DIGITAL_STOCK_VALUE } from '../../shared/constants';

export class InvalidStockError extends DomainError {
  public readonly code = 'INVALID_STOCK';
  public readonly statusCode = 400;

  constructor(message: string) {
    super(message);
  }
}

export class Stock {
  private constructor(private readonly value: number | null) {
    Object.freeze(this);
  }

  static physical(value: number): Stock {
    if (!Number.isInteger(value)) {
      throw new InvalidStockError('Stock must be an integer');
    }
    if (value < 0) {
      throw new InvalidStockError('Stock cannot be negative');
    }
    return new Stock(value);
  }

  static digital(): Stock {
    return new Stock(DIGITAL_STOCK_VALUE);
  }

  isDigitalStock(): boolean {
    return this.value === DIGITAL_STOCK_VALUE;
  }

  isPhysical(): boolean {
    return this.value !== null && this.value !== DIGITAL_STOCK_VALUE;
  }

  getValue(): number | null {
    return this.value;
  }

  equals(other: Stock): boolean {
    return this.value === other.value;
  }
}
