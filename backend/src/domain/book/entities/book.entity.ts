import { DomainError } from '../../shared/errors/domain-error';
import { DIGITAL_MAX_PRICE } from '../../shared/constants';
import { BookId } from '../value-objects/book-id.vo';
import { ISBN } from '../value-objects/isbn.vo';
import { Price } from '../value-objects/price.vo';
import { Stock } from '../value-objects/stock.vo';
import { BookStatus } from '../enums/book-status.enum';
import { StockType } from '../enums/stock-type.enum';
import { Format } from '../enums/format.enum';
import { deriveBookStatus } from '../services/book-status.service';
import { StockMovement } from './stock-movement.entity';

export class DiscontinuedBookError extends DomainError {
  public readonly code = 'DISCONTINUED_BOOK';
  public readonly statusCode = 409;

  constructor() {
    super('Cannot modify a discontinued book');
  }
}

export class DigitalStockError extends DomainError {
  public readonly code = 'DIGITAL_STOCK_IMMUTABLE';
  public readonly statusCode = 400;

  constructor() {
    super('Digital books have fixed stock');
  }
}

export class InvalidFormatForStockTypeError extends DomainError {
  public readonly code = 'FORMAT_STOCKTYPE_MISMATCH';
  public readonly statusCode = 400;

  constructor() {
    super('Format is not compatible with the book stock type');
  }
}

export class InsufficientStockError extends DomainError {
  public readonly code = 'INSUFFICIENT_STOCK';
  public readonly statusCode = 400;

  constructor() {
    super('Insufficient stock for this operation');
  }
}

export class BookNotFoundError extends DomainError {
  public readonly code = 'BOOK_NOT_FOUND';
  public readonly statusCode = 404;

  constructor() {
    super('Book not found');
  }
}

export class ISBNConflictError extends DomainError {
  public readonly code = 'ISBN_CONFLICT';
  public readonly statusCode = 409;

  constructor() {
    super('A book with this ISBN already exists');
  }
}

export class DiscontinuedBookDeletionError extends DomainError {
  public readonly code = 'DISCONTINUED_BOOK_DELETION';
  public readonly statusCode = 409;

  constructor() {
    super('Cannot delete a discontinued book');
  }
}

export interface CreateBookParams {
  title: string;
  author: string;
  isbn: string;
  category: string;
  format: Format;
  stockType: StockType;
  price: number;
  stock?: number;
  publicationDate: Date;
}

export interface UpdateBookMetadataParams {
  title?: string;
  author?: string;
  category?: string;
  format?: Format;
  price?: number;
  publicationDate?: Date;
}

export class Book {
  private readonly movements: StockMovement[] = [];

  private constructor(
    private readonly id: BookId,
    private title: string,
    private author: string,
    private readonly isbn: ISBN,
    private category: string,
    private format: Format,
    private readonly stockType: StockType,
    private price: Price,
    private stock: Stock,
    private status: BookStatus,
    private publicationDate: Date,
    private readonly createdAt: Date,
    private updatedAt: Date,
  ) {}

  static create(params: CreateBookParams): Book {
    const isbn = ISBN.create(params.isbn);
    const bookId = BookId.generate();

    if (params.stockType === StockType.DIGITAL && params.format !== Format.EBOOK) {
      throw new InvalidFormatForStockTypeError();
    }
    if (params.stockType === StockType.PHYSICAL && params.format === Format.EBOOK) {
      throw new InvalidFormatForStockTypeError();
    }

    let stock: Stock;
    let price: Price;

    if (params.stockType === StockType.DIGITAL) {
      stock = Stock.digital();
      price = Price.create(params.price, DIGITAL_MAX_PRICE);
    } else {
      stock = Stock.physical(params.stock ?? 0);
      price = Price.create(params.price);
    }

    const status = deriveBookStatus(stock, params.stockType, false);

    const now = new Date();

    return new Book(
      bookId,
      params.title,
      params.author,
      isbn,
      params.category,
      params.format,
      params.stockType,
      price,
      stock,
      status,
      params.publicationDate,
      now,
      now,
    );
  }

  updateStock(delta: number, reason: string | null): StockMovement {
    this.assertNotDiscontinued();

    if (this.stockType === StockType.DIGITAL) {
      throw new DigitalStockError();
    }

    const previousStock = this.stock.getValue();
    if (previousStock === null) {
      throw new DigitalStockError();
    }

    const newStockValue = previousStock + delta;
    if (newStockValue < 0) {
      throw new InsufficientStockError();
    }

    const newStock = Stock.physical(newStockValue);
    this.stock = newStock;
    this.status = deriveBookStatus(this.stock, this.stockType, false);
    this.updatedAt = new Date();

    const movement = StockMovement.create(
      this.id,
      delta,
      previousStock,
      newStockValue,
      reason,
    );
    this.movements.push(movement);

    return movement;
  }

  discontinue(): void {
    this.assertNotDiscontinued();
    this.status = BookStatus.DISCONTINUED;
    this.updatedAt = new Date();
  }

  updateMetadata(params: UpdateBookMetadataParams): void {
    this.assertNotDiscontinued();

    if (params.title !== undefined) {
      this.title = params.title;
    }
    if (params.author !== undefined) {
      this.author = params.author;
    }
    if (params.category !== undefined) {
      this.category = params.category;
    }
    if (params.format !== undefined) {
      if (this.stockType === StockType.DIGITAL && params.format !== Format.EBOOK) {
        throw new InvalidFormatForStockTypeError();
      }
      if (this.stockType === StockType.PHYSICAL && params.format === Format.EBOOK) {
        throw new InvalidFormatForStockTypeError();
      }
      this.format = params.format;
    }
    if (params.publicationDate !== undefined) {
      this.publicationDate = params.publicationDate;
    }
    if (params.price !== undefined) {
      const maxPrice =
        this.stockType === StockType.DIGITAL ? DIGITAL_MAX_PRICE : undefined;
      this.price = Price.create(params.price, maxPrice);
    }

    this.updatedAt = new Date();
  }

  getId(): BookId {
    return this.id;
  }

  getTitle(): string {
    return this.title;
  }

  getAuthor(): string {
    return this.author;
  }

  getISBN(): ISBN {
    return this.isbn;
  }

  getCategory(): string {
    return this.category;
  }

  getFormat(): Format {
    return this.format;
  }

  getStockType(): StockType {
    return this.stockType;
  }

  getPrice(): Price {
    return this.price;
  }

  getStock(): Stock {
    return this.stock;
  }

  getStatus(): BookStatus {
    return this.status;
  }

  getPublicationDate(): Date {
    return this.publicationDate;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getUpdatedAt(): Date {
    return this.updatedAt;
  }

  getMovements(): readonly StockMovement[] {
    return this.movements;
  }

  isDiscontinued(): boolean {
    return this.status === BookStatus.DISCONTINUED;
  }

  isDigital(): boolean {
    return this.stockType === StockType.DIGITAL;
  }

  private assertNotDiscontinued(): void {
    if (this.isDiscontinued()) {
      throw new DiscontinuedBookError();
    }
  }
}
