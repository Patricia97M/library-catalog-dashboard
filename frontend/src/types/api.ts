export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  format: Format;
  stockType: StockType;
  price: number;
  stock: number;
  status: BookStatus;
  publicationDate: string;
  createdAt: string;
  updatedAt: string;
  recentMovements?: StockMovement[];
}

export interface StockMovement {
  id: string;
  bookId: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string | null;
  createdAt: string;
}

export const Format = {
  HARDCOVER: 'HARDCOVER',
  PAPERBACK: 'PAPERBACK',
  EBOOK: 'EBOOK',
} as const
export type Format = (typeof Format)[keyof typeof Format]

export const StockType = {
  PHYSICAL: 'PHYSICAL',
  DIGITAL: 'DIGITAL',
} as const
export type StockType = (typeof StockType)[keyof typeof StockType]

export const BookStatus = {
  AVAILABLE: 'AVAILABLE',
  LOW_STOCK: 'LOW_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  DISCONTINUED: 'DISCONTINUED',
} as const
export type BookStatus = (typeof BookStatus)[keyof typeof BookStatus]

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface CreateBookDto {
  title: string;
  author: string;
  isbn: string;
  category: string;
  format: Format;
  stockType: StockType;
  price: number;
  stock?: number;
  publicationDate: string;
}

export interface UpdateBookDto {
  title?: string;
  author?: string;
  category?: string;
  format?: Format;
  price?: number;
  publicationDate?: string;
}

export interface UpdateStockDto {
  delta: number;
  reason?: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
}

export interface DashboardKPIs {
  totalInventoryValue: number;
  alertIndex: {
    lowStock: number;
    outOfStock: number;
    total: number;
  };
  categoryDistribution: CategoryItem[];
  formatVsStock: FormatStockItem[];
  ageDistribution: AgeItem[];
}

export interface CategoryItem {
  category: string;
  count: number;
  percentage: number;
}

export interface FormatStockItem {
  format: string;
  totalStock: number;
}

export interface AgeItem {
  year: number;
  count: number;
}

export interface KPIFilters {
  author?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
}
