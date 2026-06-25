import { Price } from '../../src/domain/book/value-objects/price.vo';

describe('Price Value Object', () => {
  it('should create valid price', () => {
    const price = Price.create(15.99);
    expect(price.getValue()).toBe(15.99);
  });

  it('should throw for zero', () => {
    expect(() => Price.create(0)).toThrow('Price must be greater than 0');
  });

  it('should throw for negative', () => {
    expect(() => Price.create(-1)).toThrow('Price must be greater than 0');
  });

  it('should throw for NaN', () => {
    expect(() => Price.create(NaN)).toThrow('Price must be a valid number');
  });

  it('should throw when exceeding maxPrice', () => {
    expect(() => Price.create(30, 25)).toThrow('Price must not exceed 25');
  });

  it('should allow price at max boundary', () => {
    const price = Price.create(25, 25);
    expect(price.getValue()).toBe(25);
  });

  it('should consider equal prices equal', () => {
    const a = Price.create(9.99);
    const b = Price.create(9.99);
    expect(a.equals(b)).toBe(true);
  });
});
