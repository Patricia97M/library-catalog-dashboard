import {
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';
import { isValidIsbn13 } from '../../../domain/book/value-objects/isbn.vo';

export function IsISBN13(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'IsISBN13',
      target: object.constructor,
      propertyName,
      ...(validationOptions ? { options: validationOptions } : {}),
      validator: {
        validate(value: unknown): boolean {
          return typeof value === 'string' && isValidIsbn13(value);
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must be a valid ISBN-13`;
        },
      },
    });
  };
}
