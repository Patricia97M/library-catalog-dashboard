import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { Book } from '../../domain/book/entities/book.entity';
import { User } from '../../domain/user/entities/user.entity';
import { Email } from '../../domain/user/value-objects/email.vo';
import { Format } from '../../domain/book/enums/format.enum';
import { StockType } from '../../domain/book/enums/stock-type.enum';
import type { BookRepository } from '../../domain/book/ports/book-repository.interface';
import type { PasswordHasher } from '../../domain/user/services/password-hasher.interface';
import type { UserRepository } from '../../domain/user/ports/user-repository.interface';

interface DemoBookSeed {
  title: string;
  author: string;
  isbn: string;
  category: string;
  format: Format;
  stockType: StockType;
  price: number;
  stock?: number;
  publicationDate: string;
  discontinue?: boolean;
}

const DEMO_ADMIN_EMAIL = 'admin@example.com';
const DEMO_ADMIN_PASSWORD = 'Str0ng!Pass#2026';

const DEMO_BOOKS: DemoBookSeed[] = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: 'Programacion',
    format: Format.PAPERBACK,
    stockType: StockType.PHYSICAL,
    price: 39.99,
    stock: 15,
    publicationDate: '2008-08-01',
  },
  {
    title: 'Design Patterns',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    isbn: '9780201633610',
    category: 'Arquitectura',
    format: Format.HARDCOVER,
    stockType: StockType.PHYSICAL,
    price: 54.99,
    stock: 8,
    publicationDate: '1994-10-31',
  },
  {
    title: 'Domain-Driven Design',
    author: 'Eric Evans',
    isbn: '9780321125217',
    category: 'Arquitectura',
    format: Format.HARDCOVER,
    stockType: StockType.PHYSICAL,
    price: 58.5,
    stock: 3,
    publicationDate: '2003-08-30',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt, David Thomas',
    isbn: '9780135957059',
    category: 'Programacion',
    format: Format.PAPERBACK,
    stockType: StockType.PHYSICAL,
    price: 49.9,
    stock: 0,
    publicationDate: '2019-09-13',
  },
  {
    title: 'Head First Design Patterns',
    author: 'Eric Freeman, Elisabeth Robson',
    isbn: '9780596007126',
    category: 'Patrones',
    format: Format.EBOOK,
    stockType: StockType.DIGITAL,
    price: 24.99,
    publicationDate: '2004-10-25',
  },
  {
    title: 'Clean Architecture',
    author: 'Robert C. Martin',
    isbn: '9780134494166',
    category: 'Arquitectura',
    format: Format.HARDCOVER,
    stockType: StockType.PHYSICAL,
    price: 47.99,
    stock: 12,
    publicationDate: '2017-09-20',
    discontinue: true,
  },
  {
    title: 'Effective Java',
    author: 'Joshua Bloch',
    isbn: '9780134685991',
    category: 'Lenguaje',
    format: Format.HARDCOVER,
    stockType: StockType.PHYSICAL,
    price: 62.0,
    stock: 10,
    publicationDate: '2017-01-06',
  },
];

@Injectable()
export class DemoDataSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(DemoDataSeederService.name);

  constructor(
    @Inject('UserRepository')
    private readonly userRepository: UserRepository,
    @Inject('BookRepository')
    private readonly bookRepository: BookRepository,
    @Inject('PasswordHasher')
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedAdminUser();
    await this.seedBooks();
  }

  private async seedAdminUser(): Promise<void> {
    const existingAdmin = await this.userRepository.findByEmail(
      Email.create(DEMO_ADMIN_EMAIL),
    );

    if (existingAdmin) {
      return;
    }

    const passwordHash = await this.passwordHasher.hash(DEMO_ADMIN_PASSWORD);
    const admin = User.create(DEMO_ADMIN_EMAIL, passwordHash);

    await this.userRepository.save(admin);
    this.logger.log(`Seeded demo admin user ${DEMO_ADMIN_EMAIL}`);
  }

  private async seedBooks(): Promise<void> {
    const existingBooks = await this.bookRepository.findAll({
      page: 1,
      limit: 1,
    });

    if (existingBooks.total > 0) {
      return;
    }

    for (const seed of DEMO_BOOKS) {
      const book = Book.create({
        title: seed.title,
        author: seed.author,
        isbn: seed.isbn,
        category: seed.category,
        format: seed.format,
        stockType: seed.stockType,
        price: seed.price,
        ...(seed.stock !== undefined ? { stock: seed.stock } : {}),
        publicationDate: new Date(seed.publicationDate),
      });

      if (seed.discontinue) {
        book.discontinue();
      }

      await this.bookRepository.save(book);
    }

    this.logger.log(`Seeded ${DEMO_BOOKS.length} demo books`);
  }
}
