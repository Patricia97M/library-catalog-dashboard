import { ISBN } from '../../src/domain/book/value-objects/isbn.vo';

describe('ISBN Value Object', () => {
  it('should create valid ISBN-13', () => {
    const isbn = ISBN.create('9780306406157');
    expect(isbn.toString()).toBe('9780306406157');
  });

  it('should clean hyphens and spaces', () => {
    const isbn = ISBN.create('978-0-306-40615-7');
    expect(isbn.toString()).toBe('9780306406157');
  });

  it('should throw for invalid length', () => {
    expect(() => ISBN.create('123')).toThrow('ISBN must contain exactly 13 digits');
  });

  it('should throw for invalid checksum', () => {
    expect(() => ISBN.create('9780306406158')).toThrow('Invalid ISBN-13 checksum');
  });

  it('should throw for non-numeric characters', () => {
    expect(() => ISBN.create('978030640615a')).toThrow('ISBN must contain exactly 13 digits');
  });

  it('should consider equal ISBNs equal', () => {
    const a = ISBN.create('9780306406157');
    const b = ISBN.create('978-0-306-40615-7');
    expect(a.equals(b)).toBe(true);
  });
});
