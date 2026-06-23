import { BookId } from '../../../domain/book/value-objects/book-id.vo';
import {
  BookNotFoundError,
  DiscontinuedBookDeletionError,
} from '../../../domain/book/entities/book.entity';
import { BookRepository } from '../../../domain/book/ports/book-repository.interface';

export function deleteBookUseCase(
  bookRepository: BookRepository,
): (id: string) => Promise<void> {
  return async (id) => {
    const bookId = BookId.fromString(id);
    const book = await bookRepository.findById(bookId);

    if (!book) {
      throw new BookNotFoundError();
    }

    if (book.isDiscontinued()) {
      throw new DiscontinuedBookDeletionError();
    }

    await bookRepository.delete(bookId);
  };
}
