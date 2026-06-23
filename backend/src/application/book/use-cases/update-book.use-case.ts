import { BookId } from '../../../domain/book/value-objects/book-id.vo';
import { BookNotFoundError } from '../../../domain/book/entities/book.entity';
import { BookRepository } from '../../../domain/book/ports/book-repository.interface';
import type { UpdateBookDto } from '../dtos/update-book.dto';
import type { BookResponseDto } from '../dtos/book-response.dto';
import { bookToDto } from '../mappers/book.mapper';

export function updateBookUseCase(
  bookRepository: BookRepository,
): (id: string, dto: UpdateBookDto) => Promise<BookResponseDto> {
  return async (id, dto) => {
    const bookId = BookId.fromString(id);
    const book = await bookRepository.findById(bookId);

    if (!book) {
      throw new BookNotFoundError();
    }

    book.updateMetadata({
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.author !== undefined ? { author: dto.author } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.format !== undefined ? { format: dto.format } : {}),
      ...(dto.price !== undefined ? { price: dto.price } : {}),
      ...(dto.publicationDate !== undefined
        ? { publicationDate: new Date(dto.publicationDate) }
        : {}),
    });

    await bookRepository.save(book);

    return bookToDto(book);
  };
}
