import { Email } from '../../src/domain/user/value-objects/email.vo';

describe('Email Value Object', () => {
  it('should create valid email', () => {
    const email = Email.create('test@example.com');
    expect(email.toString()).toBe('test@example.com');
  });

  it('should normalize to lowercase', () => {
    const email = Email.create('Test@Example.COM');
    expect(email.toString()).toBe('test@example.com');
  });

  it('should throw for missing @', () => {
    expect(() => Email.create('invalid')).toThrow('Invalid email format');
  });

  it('should throw for missing domain', () => {
    expect(() => Email.create('user@')).toThrow('Invalid email format');
  });

  it('should consider equal emails equal', () => {
    const a = Email.create('test@example.com');
    const b = Email.create('test@example.com');
    expect(a.equals(b)).toBe(true);
  });
});
