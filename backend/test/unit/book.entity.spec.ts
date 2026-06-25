import { Book, DiscontinuedBookError, DigitalStockError, InsufficientStockError, ISBNConflictError } from '../../src/domain/book/entities/book.entity';
import { BookId } from '../../src/domain/book/value-objects/book-id.vo';
import { ISBN } from '../../src/domain/book/value-objects/isbn.vo';
import { Price } from '../../src/domain/book/value-objects/price.vo';
import { Stock } from '../../src/domain/book/value-objects/stock.vo';
import { BookStatus } from '../../src/domain/book/enums/book-status.enum';
import { Format } from '../../src/domain/book/enums/format.enum';
import { StockType } from '../../src/domain/book/enums/stock-type.enum';

describe('Book Entity', () => {
  const validParams = {
    title: 'Test Book',
    author: 'Test Author',
    isbn: '9780306406157',
    category: 'Fiction',
    format: Format.PAPERBACK,
    stockType: StockType.PHYSICAL,
    price: 15.99,
    stock: 10,
    publicationDate: new Date('2020-01-01'),
  };

  describe('create', () => {
    it('should create a physical book with correct status', () => {
      const book = Book.create(validParams);
      expect(book.getTitle()).toBe('Test Book');
      expect(book.getStatus()).toBe(BookStatus.AVAILABLE);
      expect(book.getStock().getValue()).toBe(10);
    });

    it('should create a digital book with stock 9999 and status AVAILABLE', () => {
      const digital = Book.create({
        ...validParams,
        stockType: StockType.DIGITAL,
        format: Format.EBOOK,
        price: 9.99,
      });
      expect(digital.getStock().getValue()).toBe(9999);
      expect(digital.getStatus()).toBe(BookStatus.AVAILABLE);
      expect(digital.isDigital()).toBe(true);
    });

    it('should throw for digital price over 25', () => {
      expect(() =>
        Book.create({
          ...validParams,
          stockType: StockType.DIGITAL,
          format: Format.EBOOK,
          price: 30,
        }),
      ).toThrow('Price must not exceed 25');
    });

    it('should throw for price <= 0', () => {
      expect(() =>
        Book.create({ ...validParams, price: 0 }),
      ).toThrow('Price must be greater than 0');
    });

    it('should throw for invalid ISBN', () => {
      expect(() =>
        Book.create({ ...validParams, isbn: '123' }),
      ).toThrow('ISBN must contain exactly 13 digits');
    });

    it('should set LOW_STOCK when stock <= threshold', () => {
      const book = Book.create({ ...validParams, stock: 5 });
      expect(book.getStatus()).toBe(BookStatus.LOW_STOCK);
    });

    it('should set OUT_OF_STOCK when stock is 0', () => {
      const book = Book.create({ ...validParams, stock: 0 });
      expect(book.getStatus()).toBe(BookStatus.OUT_OF_STOCK);
    });
  });

  describe('updateStock', () => {
    it('should increase stock with positive delta', () => {
      const book = Book.create({ ...validParams, stock: 10 });
      const movement = book.updateStock(5, 'restock');
      expect(book.getStock().getValue()).toBe(15);
      expect(movement.getDelta()).toBe(5);
    });

    it('should decrease stock with negative delta', () => {
      const book = Book.create({ ...validParams, stock: 10 });
      book.updateStock(-3, 'sale');
      expect(book.getStock().getValue()).toBe(7);
    });

    it('should throw InsufficientStockError when stock goes negative', () => {
      const book = Book.create({ ...validParams, stock: 2 });
      expect(() => book.updateStock(-5, 'sale')).toThrow(InsufficientStockError);
    });

    it('should throw DigitalStockError for digital books', () => {
      const book = Book.create({
        ...validParams,
        stockType: StockType.DIGITAL,
        format: Format.EBOOK,
        price: 9.99,
      });
      expect(() => book.updateStock(1, 'test')).toThrow(DigitalStockError);
    });

    it('should throw DiscontinuedBookError when discontinued', () => {
      const book = Book.create(validParams);
      book.discontinue();
      expect(() => book.updateStock(1, 'test')).toThrow(DiscontinuedBookError);
    });

    it('should update status to LOW_STOCK after decrease', () => {
      const book = Book.create({ ...validParams, stock: 10 });
      book.updateStock(-6, 'bulk sale');
      expect(book.getStatus()).toBe(BookStatus.LOW_STOCK);
    });

    it('should update status to OUT_OF_STOCK after decrease to 0', () => {
      const book = Book.create({ ...validParams, stock: 3 });
      book.updateStock(-3, 'sale all');
      expect(book.getStatus()).toBe(BookStatus.OUT_OF_STOCK);
    });
  });

  describe('discontinue', () => {
    it('should set status to DISCONTINUED', () => {
      const book = Book.create(validParams);
      book.discontinue();
      expect(book.getStatus()).toBe(BookStatus.DISCONTINUED);
      expect(book.isDiscontinued()).toBe(true);
    });

    it('should throw when already discontinued', () => {
      const book = Book.create(validParams);
      book.discontinue();
      expect(() => book.discontinue()).toThrow(DiscontinuedBookError);
    });
  });

  describe('updateMetadata', () => {
    it('should update title and author', () => {
      const book = Book.create(validParams);
      book.updateMetadata({ title: 'New Title', author: 'New Author' });
      expect(book.getTitle()).toBe('New Title');
      expect(book.getAuthor()).toBe('New Author');
    });

    it('should throw DiscontinuedBookError when discontinued', () => {
      const book = Book.create(validParams);
      book.discontinue();
      expect(() => book.updateMetadata({ title: 'New' })).toThrow(DiscontinuedBookError);
    });

    it('should enforce digital max price on update', () => {
      const book = Book.create({
        ...validParams,
        stockType: StockType.DIGITAL,
        format: Format.EBOOK,
        price: 9.99,
      });
      expect(() => book.updateMetadata({ price: 30 })).toThrow('Price must not exceed 25');
    });
  });

  describe('delete', () => {
    it('should allow deletion of non-discontinued book', () => {
      const book = Book.create(validParams);
      expect(book.isDiscontinued()).toBe(false);
    });

    it('should be discontinued after discontinue', () => {
      const book = Book.create(validParams);
      book.discontinue();
      expect(book.isDiscontinued()).toBe(true);
    });
  });
});
