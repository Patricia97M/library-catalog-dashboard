import {
  Book,
  ISBNConflictError,
} from '../../../domain/book/entities/book.entity';
import { ISBN } from '../../../domain/book/value-objects/isbn.vo';
import { BookRepository } from '../../../domain/book/ports/book-repository.interface';
import type { CreateBookDto } from '../dtos/create-book.dto';
import type { BookResponseDto } from '../dtos/book-response.dto';
import { bookToDto } from '../mappers/book.mapper';

export function createBookUseCase(
  bookRepository: BookRepository,
): (dto: CreateBookDto) => Promise<BookResponseDto> {
  return async (dto) => {
    const isbn = ISBN.create(dto.isbn);

    const existing = await bookRepository.findByISBN(isbn);
    if (existing) {
      throw new ISBNConflictError();
    }

    const book = Book.create({
      title: dto.title,
      author: dto.author,
      isbn: dto.isbn,
      category: dto.category,
      format: dto.format,
      stockType: dto.stockType,
      price: dto.price,
      ...(dto.stock !== undefined ? { stock: dto.stock } : {}),
      publicationDate: new Date(dto.publicationDate),
    });

    await bookRepository.save(book);

    return bookToDto(book);
  };
}
