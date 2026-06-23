import { BookStatus } from '../enums/book-status.enum';
import { StockType } from '../enums/stock-type.enum';
import { Stock } from '../value-objects/stock.vo';
import { LOW_STOCK_THRESHOLD } from '../../shared/constants';

export function deriveBookStatus(
  stock: Stock,
  stockType: StockType,
  isDiscontinued: boolean,
  lowStockThreshold: number = LOW_STOCK_THRESHOLD,
): BookStatus {
  if (isDiscontinued) {
    return BookStatus.DISCONTINUED;
  }

  if (stockType === StockType.DIGITAL) {
    return BookStatus.AVAILABLE;
  }

  const stockValue = stock.getValue();

  if (stockValue === null) {
    return BookStatus.AVAILABLE;
  }

  if (stockValue === 0) {
    return BookStatus.OUT_OF_STOCK;
  }

  if (stockValue <= lowStockThreshold) {
    return BookStatus.LOW_STOCK;
  }

  return BookStatus.AVAILABLE;
}
