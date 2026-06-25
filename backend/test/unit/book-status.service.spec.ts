import { deriveBookStatus } from '../../src/domain/book/services/book-status.service';
import { BookStatus } from '../../src/domain/book/enums/book-status.enum';
import { StockType } from '../../src/domain/book/enums/stock-type.enum';
import { Stock } from '../../src/domain/book/value-objects/stock.vo';

describe('deriveBookStatus', () => {
  it('should return DISCONTINUED when discontinued', () => {
    expect(deriveBookStatus(Stock.physical(10), StockType.PHYSICAL, true)).toBe(BookStatus.DISCONTINUED);
  });

  it('should return AVAILABLE for digital books', () => {
    expect(deriveBookStatus(Stock.digital(), StockType.DIGITAL, false)).toBe(BookStatus.AVAILABLE);
  });

  it('should return AVAILABLE for stock above threshold', () => {
    expect(deriveBookStatus(Stock.physical(10), StockType.PHYSICAL, false)).toBe(BookStatus.AVAILABLE);
  });

  it('should return LOW_STOCK for stock at threshold', () => {
    expect(deriveBookStatus(Stock.physical(5), StockType.PHYSICAL, false)).toBe(BookStatus.LOW_STOCK);
  });

  it('should return LOW_STOCK for stock below threshold', () => {
    expect(deriveBookStatus(Stock.physical(3), StockType.PHYSICAL, false)).toBe(BookStatus.LOW_STOCK);
  });

  it('should return OUT_OF_STOCK for zero stock', () => {
    expect(deriveBookStatus(Stock.physical(0), StockType.PHYSICAL, false)).toBe(BookStatus.OUT_OF_STOCK);
  });

  it('should use custom threshold when provided', () => {
    expect(deriveBookStatus(Stock.physical(8), StockType.PHYSICAL, false, 10)).toBe(BookStatus.LOW_STOCK);
    expect(deriveBookStatus(Stock.physical(8), StockType.PHYSICAL, false, 5)).toBe(BookStatus.AVAILABLE);
  });
});
