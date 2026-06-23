import { BookId } from '../value-objects/book-id.vo';
import { randomUUID } from 'crypto';

export class StockMovement {
  private constructor(
    private readonly id: string,
    private readonly bookId: BookId,
    private readonly delta: number,
    private readonly previousStock: number | null,
    private readonly newStock: number | null,
    private readonly reason: string | null,
    private readonly createdAt: Date,
  ) {
    Object.freeze(this);
  }

  static create(
    bookId: BookId,
    delta: number,
    previousStock: number | null,
    newStock: number | null,
    reason: string | null,
  ): StockMovement {
    return new StockMovement(
      randomUUID(),
      bookId,
      delta,
      previousStock,
      newStock,
      reason,
      new Date(),
    );
  }

  getId(): string {
    return this.id;
  }

  getBookId(): BookId {
    return this.bookId;
  }

  getDelta(): number {
    return this.delta;
  }

  getPreviousStock(): number | null {
    return this.previousStock;
  }

  getNewStock(): number | null {
    return this.newStock;
  }

  getReason(): string | null {
    return this.reason;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }
}
