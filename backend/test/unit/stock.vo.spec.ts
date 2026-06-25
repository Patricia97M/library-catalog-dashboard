import { Stock } from '../../src/domain/book/value-objects/stock.vo';

describe('Stock Value Object', () => {
  it('should create physical stock', () => {
    const stock = Stock.physical(10);
    expect(stock.getValue()).toBe(10);
    expect(stock.isPhysical()).toBe(true);
    expect(stock.isDigitalStock()).toBe(false);
  });

  it('should create digital stock', () => {
    const stock = Stock.digital();
    expect(stock.getValue()).toBe(9999);
    expect(stock.isDigitalStock()).toBe(true);
    expect(stock.isPhysical()).toBe(false);
  });

  it('should throw for negative physical stock', () => {
    expect(() => Stock.physical(-1)).toThrow('Stock cannot be negative');
  });

  it('should throw for non-integer physical stock', () => {
    expect(() => Stock.physical(1.5)).toThrow('Stock must be an integer');
  });

  it('should allow zero physical stock', () => {
    const stock = Stock.physical(0);
    expect(stock.getValue()).toBe(0);
  });

  it('should consider equal stocks equal', () => {
    const a = Stock.physical(5);
    const b = Stock.physical(5);
    expect(a.equals(b)).toBe(true);
  });
});
