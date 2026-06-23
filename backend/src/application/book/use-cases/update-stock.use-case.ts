import { BookId } from '../../../domain/book/value-objects/book-id.vo';
import { BookNotFoundError } from '../../../domain/book/entities/book.entity';
import { BookRepository } from '../../../domain/book/ports/book-repository.interface';
import { StockMovementRepository } from '../../../domain/book/ports/stock-movement-repository.interface';
import type { UpdateStockDto } from '../dtos/update-stock.dto';
import type { BookResponseDto } from '../dtos/book-response.dto';
import { bookToDto } from '../mappers/book.mapper';

export function updateStockUseCase(
  bookRepository: BookRepository,
  stockMovementRepository: StockMovementRepository,
): (id: string, dto: UpdateStockDto) => Promise<BookResponseDto> {
  return async (id, dto) => {
    const bookId = BookId.fromString(id);
    const book = await bookRepository.findById(bookId);

    if (!book) {
      throw new BookNotFoundError();
    }

    const movement = book.updateStock(dto.delta, dto.reason ?? null);

    await bookRepository.save(book);
    await stockMovementRepository.save(movement);

    return bookToDto(book);
  };
}
