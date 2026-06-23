import { StockMovement } from '../../../domain/book/entities/stock-movement.entity';
import { BookId } from '../../../domain/book/value-objects/book-id.vo';
import { StockMovementRepository } from '../../../domain/book/ports/stock-movement-repository.interface';

export class InMemoryStockMovementRepository implements StockMovementRepository {
  private readonly movements: StockMovement[] = [];

  findByBookId(bookId: BookId): Promise<StockMovement[]> {
    return Promise.resolve(
      this.movements.filter((m) => m.getBookId().equals(bookId)),
    );
  }

  save(movement: StockMovement): Promise<void> {
    this.movements.push(movement);
    return Promise.resolve();
  }
}
