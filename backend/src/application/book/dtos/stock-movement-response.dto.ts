export interface StockMovementResponseDto {
  id: string;
  bookId: string;
  delta: number;
  previousStock: number | null;
  newStock: number | null;
  reason: string | null;
  createdAt: string;
}
