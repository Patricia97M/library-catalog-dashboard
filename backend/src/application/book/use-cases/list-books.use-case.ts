import {
  BookRepository,
  BookFilters,
} from '../../../domain/book/ports/book-repository.interface';
import type { ListBooksQueryDto } from '../dtos/list-books-query.dto';
import type { BookResponseDto } from '../dtos/book-response.dto';
import { booksToDtoList } from '../mappers/book.mapper';

export function listBooksUseCase(bookRepository: BookRepository): (
  query: ListBooksQueryDto,
) => Promise<{
  data: BookResponseDto[];
  meta: { total: number; page: number; limit: number };
}> {
  return async (query) => {
    const filters: BookFilters = {
      ...(query.author ? { author: query.author } : {}),
      ...(query.category ? { category: query.category } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.format ? { format: query.format } : {}),
      ...(query.stockType ? { stockType: query.stockType } : {}),
      ...(query.minPrice !== undefined ? { minPrice: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { maxPrice: query.maxPrice } : {}),
      ...(query.search ? { search: query.search } : {}),
      ...(query.sortBy ? { sortBy: query.sortBy } : {}),
      ...(query.order ? { order: query.order } : {}),
      page: query.page ?? 1,
      limit: query.limit ?? 10,
    };

    const result = await bookRepository.findAll(filters);

    return {
      data: booksToDtoList(result.data),
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
      },
    };
  };
}
