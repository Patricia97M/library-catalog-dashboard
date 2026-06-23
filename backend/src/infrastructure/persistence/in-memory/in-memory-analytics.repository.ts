import {
  AnalyticsRepository,
  DashboardKPIs,
  KPIFilters,
} from '../../../domain/analytics/ports/analytics-repository.interface';
import { BookRepository } from '../../../domain/book/ports/book-repository.interface';
import { BookStatus } from '../../../domain/book/enums/book-status.enum';
import { StockType } from '../../../domain/book/enums/stock-type.enum';

export class InMemoryAnalyticsRepository implements AnalyticsRepository {
  constructor(private readonly bookRepository: BookRepository) {}

  async getKPIs(filters?: KPIFilters): Promise<DashboardKPIs> {
    const result = await this.bookRepository.findAll({ limit: 10000 });
    let books = result.data;

    if (filters) {
      if (filters.author) {
        const query = filters.author.toLowerCase();
        books = books.filter((b) =>
          b.getAuthor().toLowerCase().includes(query),
        );
      }
      if (filters.category) {
        const query = filters.category.toLowerCase();
        books = books.filter((b) =>
          b.getCategory().toLowerCase().includes(query),
        );
      }
      if (filters.priceMin !== undefined) {
        books = books.filter(
          (b) => b.getPrice().getValue() >= filters.priceMin!,
        );
      }
      if (filters.priceMax !== undefined) {
        books = books.filter(
          (b) => b.getPrice().getValue() <= filters.priceMax!,
        );
      }
    }

    const physicalBooks = books.filter(
      (b) => b.getStockType() === StockType.PHYSICAL,
    );

    const totalInventoryValue = physicalBooks.reduce(
      (sum, b) =>
        sum + b.getPrice().getValue() * (b.getStock().getValue() ?? 0),
      0,
    );

    const lowStock = books.filter(
      (b) => b.getStatus() === BookStatus.LOW_STOCK,
    ).length;
    const outOfStock = books.filter(
      (b) => b.getStatus() === BookStatus.OUT_OF_STOCK,
    ).length;

    const categoryMap = new Map<string, number>();
    books.forEach((b) => {
      const cat = b.getCategory();
      categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + 1);
    });
    const totalBooks = books.length;
    const categoryDistribution = Array.from(categoryMap.entries()).map(
      ([category, count]) => ({
        category,
        count,
        percentage: totalBooks > 0 ? Math.round((count / totalBooks) * 100) : 0,
      }),
    );

    const formatStockMap = new Map<string, number>();
    books.forEach((b) => {
      const fmt = b.getFormat();
      formatStockMap.set(
        fmt,
        (formatStockMap.get(fmt) ?? 0) + (b.getStock().getValue() ?? 0),
      );
    });
    const formatVsStock = Array.from(formatStockMap.entries()).map(
      ([format, totalStock]) => ({
        format,
        totalStock,
      }),
    );

    const ageMap = new Map<number, number>();
    books.forEach((b) => {
      const year = b.getPublicationDate().getFullYear();
      ageMap.set(year, (ageMap.get(year) ?? 0) + 1);
    });
    const ageDistribution = Array.from(ageMap.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year - a.year);

    return {
      totalInventoryValue,
      alertIndex: { lowStock, outOfStock, total: lowStock + outOfStock },
      categoryDistribution,
      formatVsStock,
      ageDistribution,
    };
  }
}
