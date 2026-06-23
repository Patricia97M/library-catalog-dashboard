import { Book } from '../../../domain/book/entities/book.entity';
import { BookId } from '../../../domain/book/value-objects/book-id.vo';
import { ISBN } from '../../../domain/book/value-objects/isbn.vo';
import {
  BookRepository,
  BookFilters,
  PaginatedResult,
} from '../../../domain/book/ports/book-repository.interface';

export class InMemoryBookRepository implements BookRepository {
  private readonly books = new Map<string, Book>();

  findById(id: BookId): Promise<Book | null> {
    return Promise.resolve(this.books.get(id.toString()) ?? null);
  }

  findByISBN(isbn: ISBN): Promise<Book | null> {
    return Promise.resolve(
      Array.from(this.books.values()).find((b) => b.getISBN().equals(isbn)) ??
        null,
    );
  }

  findAll(filters?: BookFilters): Promise<PaginatedResult<Book>> {
    let result = Array.from(this.books.values());

    if (filters) {
      if (filters.author) {
        result = result.filter((b) => b.getAuthor() === filters.author);
      }
      if (filters.category) {
        result = result.filter((b) => b.getCategory() === filters.category);
      }
      if (filters.minPrice !== undefined) {
        result = result.filter(
          (b) => b.getPrice().getValue() >= filters.minPrice!,
        );
      }
      if (filters.maxPrice !== undefined) {
        result = result.filter(
          (b) => b.getPrice().getValue() <= filters.maxPrice!,
        );
      }
      if (filters.isbn) {
        result = result.filter((b) => b.getISBN().toString() === filters.isbn);
      }
      if (filters.status) {
        result = result.filter((b) => b.getStatus() === filters.status);
      }
      if (filters.format) {
        result = result.filter((b) => b.getFormat() === filters.format);
      }
      if (filters.stockType) {
        result = result.filter((b) => b.getStockType() === filters.stockType);
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(
          (b) =>
            b.getTitle().toLowerCase().includes(q) ||
            b.getAuthor().toLowerCase().includes(q),
        );
      }

      if (filters.sortBy) {
        result.sort((a, b) => {
          let cmp = 0;
          switch (filters.sortBy) {
            case 'title':
              cmp = a.getTitle().localeCompare(b.getTitle());
              break;
            case 'price':
              cmp = a.getPrice().getValue() - b.getPrice().getValue();
              break;
            case 'stock':
              cmp =
                (a.getStock().getValue() ?? 0) - (b.getStock().getValue() ?? 0);
              break;
            case 'createdAt':
              cmp = a.getCreatedAt().getTime() - b.getCreatedAt().getTime();
              break;
          }
          return filters.order === 'desc' ? -cmp : cmp;
        });
      }
    }

    const total = result.length;
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 10;
    const start = (page - 1) * limit;
    const data = result.slice(start, start + limit);

    return Promise.resolve({ data, total, page, limit });
  }

  save(book: Book): Promise<void> {
    this.books.set(book.getId().toString(), book);
    return Promise.resolve();
  }

  delete(id: BookId): Promise<void> {
    this.books.delete(id.toString());
    return Promise.resolve();
  }
}
