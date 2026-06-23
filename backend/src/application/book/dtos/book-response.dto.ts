import { BookStatus } from '../../../domain/book/enums/book-status.enum';
import { Format } from '../../../domain/book/enums/format.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';
import { StockMovementResponseDto } from './stock-movement-response.dto';

export interface BookResponseDto {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  format: Format;
  stockType: StockType;
  price: number;
  stock: number | null;
  status: BookStatus;
  publicationDate: string;
  createdAt: string;
  updatedAt: string;
  recentMovements?: StockMovementResponseDto[];
}
