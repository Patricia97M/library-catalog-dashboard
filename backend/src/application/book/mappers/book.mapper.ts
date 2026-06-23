import { Book } from '../../../domain/book/entities/book.entity';
import { StockMovement } from '../../../domain/book/entities/stock-movement.entity';
import { StockMovementResponseDto } from '../dtos/stock-movement-response.dto';
import { BookResponseDto } from '../dtos/book-response.dto';

export function bookToDto(
  book: Book,
  includeMovements?: boolean,
): BookResponseDto {
  return {
    id: book.getId().toString(),
    title: book.getTitle(),
    author: book.getAuthor(),
    isbn: book.getISBN().toString(),
    category: book.getCategory(),
    format: book.getFormat(),
    stockType: book.getStockType(),
    price: book.getPrice().getValue(),
    stock: book.getStock().getValue(),
    status: book.getStatus(),
    publicationDate: book.getPublicationDate().toISOString(),
    createdAt: book.getCreatedAt().toISOString(),
    updatedAt: book.getUpdatedAt().toISOString(),
    ...(includeMovements
      ? {
          recentMovements: book.getMovements().map((m) => movementToDto(m)),
        }
      : {}),
  };
}

export function movementToDto(
  movement: StockMovement,
): StockMovementResponseDto {
  return {
    id: movement.getId(),
    bookId: movement.getBookId().toString(),
    delta: movement.getDelta(),
    previousStock: movement.getPreviousStock(),
    newStock: movement.getNewStock(),
    reason: movement.getReason(),
    createdAt: movement.getCreatedAt().toISOString(),
  };
}

export function booksToDtoList(books: Book[]): BookResponseDto[] {
  return books.map((book) => bookToDto(book));
}

export function booksToDtoPage(
  books: Book[],
  total: number,
  page: number,
  limit: number,
): {
  data: BookResponseDto[];
  meta: { total: number; page: number; limit: number };
} {
  return {
    data: booksToDtoList(books),
    meta: { total, page, limit },
  };
}
