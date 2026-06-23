import { StockMovement } from '../entities/stock-movement.entity';
import { BookId } from '../value-objects/book-id.vo';

export interface StockMovementRepository {
  findByBookId(bookId: BookId): Promise<StockMovement[]>;
  save(movement: StockMovement): Promise<void>;
}
