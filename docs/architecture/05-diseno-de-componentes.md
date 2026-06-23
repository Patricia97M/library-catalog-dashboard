# Diseño de Componentes — Clean Architecture Layers

## 1. Diagrama de Capas (Backend)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        INFRASTRUCTURE LAYER                             │
│  (NestJS — Controllers, Guards, Filters, Repositories Implementations) │
│                                                                         │
│  ┌──────────────────────┐  ┌──────────────────┐  ┌───────────────────┐ │
│  │   BooksController    │  │   AuthController  │  │DashboardController│ │
│  │   (NestJS decorators)│  │   (NestJS decor)  │  │(NestJS decorators)│ │
│  └──────────┬───────────┘  └────────┬─────────┘  └────────┬──────────┘ │
│             │                       │                      │            │
│  ┌──────────▼───────────┐  ┌────────▼─────────┐  ┌────────▼──────────┐ │
│  │   JwtAuthGuard       │  │   AdminGuard     │  │GlobalExceptionFilt│ │
│  │   (NestJS Guard)     │  │   (NestJS Guard) │  │(RFC7807)          │ │
│  └──────────────────────┘  └──────────────────┘  └───────────────────┘ │
│                                                                         │
│  ┌──────────────────────┐  ┌──────────────────┐                        │
│  │InMemoryBookRepository│  │ BcryptPasswordHasher│                     │
│  │PostgresBookRepository│  │ JwtTokenService   │                       │
│  └──────────────────────┘  └──────────────────┘                        │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  NestJS Module Wiring (DI, providers, imports)                    │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                   Depende de (inversión de dependencia)
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        APPLICATION LAYER                                │
│  (Casos de Uso — Orquestación, DTOs, Mappers)                          │
│                                                                         │
│  ┌──────────────────────┐  ┌──────────────────┐  ┌───────────────────┐ │
│  │  CreateBookUseCase   │  │  LoginUseCase    │  │GetDashboardKPIs-  │ │
│  │  UpdateStockUseCase  │  │  RegisterUseCase │  │UseCase            │ │
│  │  DiscontinueBookUseCase│ └──────────────────┘  └───────────────────┘ │
│  │  GetBookUseCase      │                                              │
│  │  ListBooksUseCase    │                                              │
│  │  DeleteBookUseCase   │                                              │
│  └──────────────────────┘                                              │
│                                                                         │
│  Inyección de dependencias: BookRepository, PasswordHasher, TokenService│
│  (vía constructor — depende de interfaces, no implementaciones)        │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                   Depende de (interfaces/domain)
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          DOMAIN LAYER                                   │
│  (TypeScript Puro — Sin dependencias externas)                         │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  ENTITIES                                                        │   │
│  │  ┌──────────────┐  ┌──────────────────┐  ┌──────────────────┐   │   │
│  │  │     Book      │  │  StockMovement   │  │     User         │   │   │
│  │  │  + id         │  │  + movementId    │  │  + id            │   │   │
│  │  │  + isbn       │  │  + bookId        │  │  + email         │   │   │
│  │  │  + title      │  │  + previousStock │  │  + passwordHash  │   │   │
│  │  │  + author     │  │  + newStock      │  │  + role          │   │   │
│  │  │  + category   │  │  + type          │  └──────────────────┘   │   │
│  │  │  + price      │  │  + reason        │                         │   │
│  │  │  + stock      │  │  + timestamp     │                         │   │
│  │  │  + stockType  │  └──────────────────┘                         │   │
│  │  │  + status     │                                               │   │
│  │  │  + format     │                                               │   │
│  │  │  + createdAt  │                                               │   │
│  │  │  + updatedAt  │                                               │   │
│  │  └──────────────┘                                               │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  VALUE OBJECTS                    ENUMS                          │   │
│  │  ┌──────────────┐                ┌──────────────────────┐       │   │
│  │  │  BookId      │                │  BookStatus          │       │   │
│  │  │  UserId      │                │  ├─ AVAILABLE        │       │   │
│  │  │  ISBN        │                │  ├─ LOW_STOCK        │       │   │
│  │  │  Price       │                │  ├─ OUT_OF_STOCK     │       │   │
│  │  │  Stock       │                │  └─ DISCONTINUED     │       │   │
│  │  │  Email       │                │                      │       │   │
│  │  └──────────────┘                │                      │       │   │
│  │                                  │  StockType           │       │   │
│  │                                  │  ├─ PHYSICAL         │       │   │
│  │                                  │  └─ DIGITAL          │       │   │
│  │                                  │                      │       │   │
│  │                                  │  Format              │       │   │
│  │                                  │  ├─ HARDCOVER        │       │   │
│  │                                  │  ├─ PAPERBACK        │       │   │
│  │                                  │  └─ EBOOK            │       │   │
│  │                                  │                      │       │   │
│  │                                  │  Role                │       │   │
│  │                                  │  └─ ADMIN            │       │   │
│  │                                  └──────────────────────┘       │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  PORTS (Interfaces)              DOMAIN ERRORS                    │   │
│  │  ┌──────────────────────┐       ┌──────────────────────────┐     │   │
│  │  │  BookRepository          │  │  BookNotFoundError       │     │   │
│  │  │  ├─ save()               │  │  InvalidPriceError       │     │   │
│  │  │  ├─ findById()           │  │  InvalidStockError       │     │   │
│  │  │  ├─ findByIsbn()         │  │  DiscontinuedError       │     │   │
│  │  │  ├─ findAll()            │  │  InvalidISBNError        │     │   │
│  │  │  ├─ delete()             │  │  DigitalStockError       │     │   │
│  │  │  └─ existsByIsbn()       │  └──────────────────────────┘     │   │
│  │  │                          │                                    │   │
│  │  │  StockMovementRepository │                                    │   │
│  │  │  ├─ save()               │                                    │   │
│  │  │  ├─ findByBookId()       │                                    │   │
│  │  │  └─ findAll()            │                                    │   │
│  │  │                          │                                    │   │
│  │  │  UserRepository          │                                    │   │
│  │  │  ├─ findByEmail()        │                                    │   │
│  │  │  └─ save()               │                                    │   │
│  │  │                          │                                    │   │
│  │  │  PasswordHasher          │                                    │   │
│  │  │  TokenService            │                                    │   │
│  │  └──────────────────────────┘                                    │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

## 2. Diagrama de Capas (Frontend)

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND APPLICATION                          │
│  React + TypeScript + Redux Toolkit + TailwindCSS                    │
└─────────────────────────────────────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│   FEATURE: Books    │  │  FEATURE: Auth      │  │  FEATURE: Dashboard │
│                     │  │                     │  │                     │
│  ┌───────────────┐  │  │  ┌───────────────┐  │  │  ┌───────────────┐  │
│  │   components/  │  │  │  │  components/  │  │  │  │  components/  │  │
│  │  ├─ BookList   │  │  │  │  LoginForm    │  │  │  │  KPICards     │  │
│  │  ├─ BookForm   │  │  │  │  RegisterForm │  │  │  │  StockChart   │  │
│  │  ├─ BookCard   │  │  │  └───────────────┘  │  │  │  StatusPie    │  │
│  │  └─ StockDialog│  │  │                     │  │  └───────────────┘  │
│  └───────────────┘  │  │  ┌───────────────┐  │  │                     │
│                     │  │  │    hooks/      │  │  │  ┌───────────────┐  │
│  ┌───────────────┐  │  │  │  useAuth       │  │  │  │    hooks/      │  │
│  │    hooks/      │  │  │  └───────────────┘  │  │  │  useDashboard  │  │
│  │  useBooks      │  │  │                     │  │  └───────────────┘  │
│  └───────────────┘  │  │  ┌───────────────┐  │  │                     │
│                     │  │  │    slices/     │  │  │  ┌───────────────┐  │
│  ┌───────────────┐  │  │  │  authSlice     │  │  │  │    slices/     │  │
│  │    slices/     │  │  │  └───────────────┘  │  │  │  dashboardSlice│  │
│  │  booksUiSlice  │  │  │                     │  │  └───────────────┘  │
│  └───────────────┘  │  │  ┌───────────────┐  │  │                     │
│                     │  │  │   services/    │  │  │  ┌───────────────┐  │
│  ┌───────────────┐  │  │  │  authApi      │  │  │  │   services/    │  │
│  │   services/    │  │  │  └───────────────┘  │  │  │  dashboardApi │  │
│  │  booksApi      │  │  │                     │  │  └───────────────┘  │
│  └───────────────┘  │  └─────────────────────┘  └─────────────────────┘
└─────────────────────┘
          │                         │                         │
          └─────────────────────────┼─────────────────────────┘
                                    │
                                    ▼
                    ┌──────────────────────────────┐
                    │         SHARED LAYER          │
                    │                              │
                    │  ┌────────────────────────┐  │
                    │  │   components/          │  │
                    │  │  ├─ LoadingSpinner     │  │
                    │  │  ├─ ErrorAlert         │  │
                    │  │  ├─ Pagination         │  │
                    │  │  ├─ ConfirmDialog      │  │
                    │  │  └─ StatusBadge        │  │
                    │  └────────────────────────┘  │
                    │                              │
                    │  ┌────────────────────────┐  │
                    │  │   hooks/               │  │
                    │  │  ├─ useDebounce        │  │
                    │  │  └─ usePagination      │  │
                    │  └────────────────────────┘  │
                    │                              │
                    │  ┌────────────────────────┐  │
                    │  │   utils/               │  │
                    │  │  ├─ formatters.ts      │  │
                    │  │  └─ validators.ts      │  │
                    │  └────────────────────────┘  │
                    │                              │
                    │  ┌────────────────────────┐  │
                    │  │   types/               │  │
                    │  │  ├─ api.types.ts       │  │
                    │  │  └─ domain.types.ts    │  │
                    │  └────────────────────────┘  │
                    │                              │
                    │  ┌────────────────────────┐  │
                    │  │   charts/              │  │
                    │  │  ├─ BarChartWrapper    │  │
                    │  │  ├─ PieChartWrapper    │  │
                    │  │  └─ LineChartWrapper   │  │
                    │  └────────────────────────┘  │
                    └──────────────────────────────┘
                                    │
                                    ▼
                    ┌──────────────────────────────┐
                    │         REDUX STORE           │
                    │                              │
                    │  ┌────────────────────────┐  │
                    │  │  store.ts              │  │
                    │  │  ├─ configureStore()   │  │
                    │  │  ├─ booksApi (RTKQ)    │  │
                    │  │  ├─ authApi (RTKQ)     │  │
                    │  │  ├─ dashboardApi (RTKQ)│  │
                    │  │  ├─ booksUiSlice       │  │
                    │  │  ├─ authSlice          │  │
                    │  │  └─ dashboardSlice     │  │
                    │  └────────────────────────┘  │
                    └──────────────────────────────┘
```

## 3. Mapa de Dependencias entre Capas

```
Backend:
  Infrastructure (NestJS) ──depende de──→ Application ──depende de──→ Domain
       │                        │                        │
       │                        ▼                        │
       │          [UseCase dependen de interfaces]        │
       │          [BookRepository port] ◄─────────────────│
       └────────── Implementa BookRepository ────────────┘

Frontend:
  Components ──usa──→ Hooks (custom) ──usa──→ RTK Query / Slices
       │                                      │
       └────────────── usa tipos ─────────────┘
  Components nunca llaman a fetch directamente.
  Hooks encapsulan lógica de estado y RTK Query.
```

## 4. Principios de Acoplamiento

| Principio | Cómo se aplica |
|---|---|
| **Dependency Inversion** | Domain define interfaces (ports). Infrastructure implementa. Application inyecta. |
| **Single Responsibility** | Cada caso de uso = una operación. Cada controller = un recurso. |
| **Open/Closed** | Nuevos repositorios = nueva clase implementando interfaz. Casos de uso no se modifican. |
| **Interface Segregation** | Repositorios con métodos específicos. Sin métodos genéricos. |
| **Law of Demeter** | Book no expone internas de StockMovement directamente. Solo append. |
