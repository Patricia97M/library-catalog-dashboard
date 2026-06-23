import { Module } from '@nestjs/common';
import { BookRepository } from '../../domain/book/ports/book-repository.interface';
import { StockMovementRepository } from '../../domain/book/ports/stock-movement-repository.interface';
import { InMemoryBookRepository } from '../persistence/in-memory/in-memory-book.repository';
import { InMemoryStockMovementRepository } from '../persistence/in-memory/in-memory-stock-movement.repository';
import { createBookUseCase } from '../../application/book/use-cases/create-book.use-case';
import { getBookUseCase } from '../../application/book/use-cases/get-book.use-case';
import { listBooksUseCase } from '../../application/book/use-cases/list-books.use-case';
import { updateBookUseCase } from '../../application/book/use-cases/update-book.use-case';
import { deleteBookUseCase } from '../../application/book/use-cases/delete-book.use-case';
import { updateStockUseCase } from '../../application/book/use-cases/update-stock.use-case';
import { discontinueBookUseCase } from '../../application/book/use-cases/discontinue-book.use-case';
import { BooksController } from '../http/controllers/books.controller';
import { AuthModule } from './auth.module';

const bookRepositoryProvider = {
  provide: 'BookRepository',
  useClass: InMemoryBookRepository,
};
const stockMovementRepositoryProvider = {
  provide: 'StockMovementRepository',
  useClass: InMemoryStockMovementRepository,
};
const createBookUseCaseProvider = {
  provide: 'createBookUseCase',
  useFactory: (repo: BookRepository) => createBookUseCase(repo),
  inject: ['BookRepository'],
};
const getBookUseCaseProvider = {
  provide: 'getBookUseCase',
  useFactory: (repo: BookRepository) => getBookUseCase(repo),
  inject: ['BookRepository'],
};
const listBooksUseCaseProvider = {
  provide: 'listBooksUseCase',
  useFactory: (repo: BookRepository) => listBooksUseCase(repo),
  inject: ['BookRepository'],
};
const updateBookUseCaseProvider = {
  provide: 'updateBookUseCase',
  useFactory: (repo: BookRepository) => updateBookUseCase(repo),
  inject: ['BookRepository'],
};
const deleteBookUseCaseProvider = {
  provide: 'deleteBookUseCase',
  useFactory: (repo: BookRepository) => deleteBookUseCase(repo),
  inject: ['BookRepository'],
};
const updateStockUseCaseProvider = {
  provide: 'updateStockUseCase',
  useFactory: (repo: BookRepository, stockRepo: StockMovementRepository) =>
    updateStockUseCase(repo, stockRepo),
  inject: ['BookRepository', 'StockMovementRepository'],
};
const discontinueBookUseCaseProvider = {
  provide: 'discontinueBookUseCase',
  useFactory: (repo: BookRepository) => discontinueBookUseCase(repo),
  inject: ['BookRepository'],
};

@Module({
  imports: [AuthModule],
  controllers: [BooksController],
  providers: [
    bookRepositoryProvider,
    stockMovementRepositoryProvider,
    createBookUseCaseProvider,
    getBookUseCaseProvider,
    listBooksUseCaseProvider,
    updateBookUseCaseProvider,
    deleteBookUseCaseProvider,
    updateStockUseCaseProvider,
    discontinueBookUseCaseProvider,
  ],
  exports: ['BookRepository', 'StockMovementRepository'],
})
export class BookModule {}
