import { Book } from '../entities/book.entity';
import { BookId } from '../value-objects/book-id.vo';
import { ISBN } from '../value-objects/isbn.vo';

export interface BookFilters {
  author?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  isbn?: string;
  status?: string;
  format?: string;
  stockType?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface BookRepository {
  findById(id: BookId): Promise<Book | null>;
  findAll(filters?: BookFilters): Promise<PaginatedResult<Book>>;
  findByISBN(isbn: ISBN): Promise<Book | null>;
  save(book: Book): Promise<void>;
  delete(id: BookId): Promise<void>;
}
