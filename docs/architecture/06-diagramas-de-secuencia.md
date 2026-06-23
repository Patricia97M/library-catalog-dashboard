# Diagramas de Secuencia

## Convenciones

```
Actor         Capa Frontend    Capa HTTP      Capa App       Capa Domain     Capa Infra
  │                │               │              │               │              │
  │                │               │              │               │              │
  ├── acción ─────►│              │              │               │              │
  │                ├── request ──►│              │               │              │
  │  │              ├── controller ──►│              │              │
  │                │              │              ├── use case ──►│              │
  │                │              │              │               ├── entity ───►│
  │                │              │              │               │              ├── repo ──►
```

---

## 1. CreateBook

```
Actor (ADMIN)        Frontend          BooksController   CreateBookUseCase    Book Entity    BookRepository
    │                  │                    │                  │                 │                │
    │  Fill form       │                    │                  │                 │                │
    │─────────────────►│                    │                  │                 │                │
    │                  │                    │                  │                 │                │
│  │  POST /books       │                  │                 │                │
│  │  {title, author,   │                  │                 │                │
│  │   isbn, category,  │                  │                 │                │
│  │   price, stock,    │                  │                 │                │
│  │   stockType,       │                  │                 │                │
│  │   format,          │                  │                 │                │
│  │   publicationDate} │                  │                 │                │
    │                  │──────────────────►│                  │                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │  Deserialize DTO │                 │                │
    │                  │                    │  Validate DTO    │                 │                │
    │                  │                    │  (ValidationPipe)│                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │  execute(dto)    │                 │                │
    │                  │                    │─────────────────►│                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  Book.create(  │                │
    │                  │                    │                  │    bookId,      │                │
    │                  │                    │                  │    isbn,        │                │
    │                  │                    │                  │    title,       │                │
    │                  │                    │                  │    author,      │                │
    │                  │                    │                  │    category,    │                │
    │                  │                    │                  │    price,       │                │
    │                  │                    │                  │    stock,       │                │
    │                  │                    │                  │    stockType,   │                │
    │                  │                    │                  │    format,      │                │
    │                  │                    │                  │    publicationDate,              │
    │                  │                    │                  │    threshold)   │                │
    │                  │                    │                  │────────────────►│                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  Valida BR01    │                │
    │                  │                    │                  │  Valida BR02/03 │                │
    │                  │                    │                  │  Calcula status │                │
    │                  │                    │                  │  (BR04-BR07)    │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  save(book)     │                │
    │                  │                    │                  │─────────────────────────────────►│
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  return Book    │                │
    │                  │                    │                  │◄─────────────────────────────────┤
    │                  │                    │                  │                 │                │
    │                  │                    │  ← book DTO     │                 │                │
    │                  │                    │◄─────────────────│                 │                │
    │                  │                    │                  │                 │                │
    │                  │  ← 201 Created    │                  │                 │                │
    │                  │◄───────────────────│                  │                 │                │
    │                  │                    │                  │                 │                │
    │  Show success    │                    │                  │                 │                │
    │◄─────────────────│                    │                  │                 │                │
```

**Validaciones**: BR01, BR02, BR03, BR04-BR07
**Errores**: 400 si validación falla, 401 si no autenticado, 403 si no ADMIN

---

## 2. UpdateStock

```
Actor (ADMIN)        Frontend          BooksController   UpdateStockUseCase    Book Entity    BookRepository
    │                  │                    │                  │                 │                │
    │                  │  PATCH /books/:id/stock               │                 │                │
    │                  │  {quantity: 10,    │                  │                 │                │
    │                  │   reason: "restock"│                  │                 │                │
    │                  │──────────────────►│                  │                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │  extract user    │                 │                │
    │                  │                    │  (JwtAuthGuard)  │                 │                │
    │                  │                    │  validate ADMIN  │                 │                │
    │                  │                    │  (AdminGuard)    │                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │  execute(        │                 │                │
    │                  │                    │    bookId,       │                 │                │
    │                  │                    │    quantity,     │                 │                │
    │                  │                    │    reason)       │                 │                │
    │                  │                    │─────────────────►│                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │ findById(id)   │                │
    │                  │                    │                  │────────────────────────────────►│
    │                  │                    │                  │                                 │
    │                  │                    │                  │  ← Book | null                 │
    │                  │                    │                  │◄────────────────────────────────│
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  book.updateStock(              │
    │                  │                    │                  │    quantity,     │                │
    │                  │                    │                  │    reason)       │                │
    │                  │                    │                  │────────────────►│                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  Valida BR09:   │                │
    │                  │                    │                  │  not DISCONTINUED               │
    │                  │                    │                  │  Valida BR10:    │                │
    │                  │                    │                  │  stockType=PHYSICAL             │
    │                  │                    │                  │  Valida BR11:    │                │
    │                  │                    │                  │  newStock >= 0  │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  Actualiza stock│                │
    │                  │                    │                  │  Recalcula status│               │
    │                  │                    │                  │  (BR04-BR07)    │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  Crea StockMovement(            │
    │                  │                    │                  │    previousStock,│               │
    │                  │                    │                  │    newStock,     │               │
    │                  │                    │                  │    reason)       │               │
    │                  │                    │                  │◄────────────────│                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  save(book) [Unit of Work]     │
    │                  │                    │                  │────────────────────────────────►│
    │                  │                    │                  │  (persiste stock + movimiento)  │
    │                  │                    │                  │◄────────────────────────────────│
    │                  │                    │                  │                 │                │
    │                  │                    │  ← book DTO     │                 │                │
    │                  │                    │◄─────────────────│                 │                │
    │                  │                    │                  │                 │                │
    │                  │  ← 200 OK         │                  │                 │                │
    │                  │◄───────────────────│                  │                 │                │
    │                  │                    │                  │                 │                │
```

**Validaciones**: BR09 (not discontinued), BR10 (solo PHYSICAL), BR11 (newStock >= 0), BR04-BR07 (status recalculation)
**Errores**: 400 (invalid stock), 404 (book not found), 409 (discontinued), 401, 403

---

## 3. DiscontinueBook

```
Actor (ADMIN)        Frontend          BooksController   DiscontinueUseCase    Book Entity    BookRepository
    │                  │                    │                  │                 │                │
    │                  │  PATCH /books/:id/discontinue         │                 │                │
    │                  │──────────────────►│                  │                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │  AuthGuard OK    │                 │                │
    │                  │                    │  AdminGuard OK   │                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │  execute(bookId) │                 │                │
    │                  │                    │─────────────────►│                 │                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │ findById(id)   │                │
    │                  │                    │                  │────────────────────────────────►│
    │                  │                    │                  │  ← Book                        │
    │                  │                    │                  │◄────────────────────────────────│
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  book.discontinue()             │
    │                  │                    │                  │────────────────►│                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  Status = DISCONTINUED         │
    │                  │                    │                  │  (sin validación                │
    │                  │                    │                  │   previa — se puede             │
    │                  │                    │                  │   discontinue desde             │
    │                  │                    │                  │   cualquier estado)             │
    │                  │                    │                  │◄────────────────│                │
    │                  │                    │                  │                 │                │
    │                  │                    │                  │  save(book)     │                │
    │                  │                    │                  │────────────────────────────────►│
    │                  │                    │                  │◄────────────────────────────────│
    │                  │                    │                  │                 │                │
    │                  │                    │  ← book DTO     │                 │                │
    │                  │                    │◄─────────────────│                 │                │
    │                  │                    │                  │                 │                │
    │                  │  ← 200 OK         │                  │                 │                │
    │                  │◄───────────────────│                  │                 │                │
    │                  │                    │                  │                 │                │
```

**Validaciones**: BR08 (solo ADMIN puede), BR09 (terminal — ya no se puede modificar después)
**Errores**: 404 (book not found), 401, 403 (no ADMIN)

---

## 4. Login

```
Actor (User)           Frontend            AuthController    LoginUseCase    UserRepository    JwtService
    │                    │                    │                  │               │                │
    │  Fill credentials  │                    │                  │               │                │
    │───────────────────►│                    │                  │               │                │
    │                    │                    │                  │               │                │
    │                    │  POST /auth/login  │                  │               │                │
    │                    │  {email, password} │                  │               │                │
    │                    │───────────────────►│                  │               │                │
    │                    │                    │                  │               │                │
    │                    │                    │  execute(dto)    │               │                │
    │                    │                    │─────────────────►│               │                │
    │                    │                    │                  │               │                │
    │                    │                    │                  │ findByEmail(e)│                │
    │                    │                    │                  │──────────────►│                │
    │                    │                    │                  │               │                │
    │                    │                    │                  │  ← User|null  │                │
    │                    │                    │                  │◄──────────────│                │
    │                    │                    │                  │               │                │
    │                    │                    │                  │ if !user → error 401          │
    │                    │                    │                  │               │                │
    │                    │                    │                  │ bcrypt.compare(               │
    │                    │                    │                  │   password,    │               │
    │                    │                    │                  │   user.hash)   │               │
    │                    │                    │                  │               │                │
    │                    │                    │                  │ if invalid → error 401       │
    │                    │                    │                  │               │                │
    │                    │                    │                  │ generateToken(               │
    │                    │                    │                  │   user.id,     │               │
    │                    │                    │                  │   user.role)   │               │
    │                    │                    │                  │──────────────────────────────►│
    │                    │                    │                  │               │                │
    │                    │                    │                  │  ← token      │                │
    │                    │                    │                  │◄──────────────────────────────│
    │                    │                    │                  │               │                │
    │                    │                    │  ← {accessToken, │               │                │
    │                    │                    │       user}      │               │                │
    │                    │                    │◄─────────────────│               │                │
    │                    │                    │                  │               │                │
    │                    │  ← 200 OK + token │                  │               │                │
    │                    │◄───────────────────│                  │               │                │
    │                    │                    │                  │               │                │
    │  Store token       │                    │                  │               │                │
    │◄───────────────────│                    │                  │               │                │
```

**Validaciones**: Email format, password not empty
**Errores**: 401 (invalid credentials), 400 (validation error)

---

## 5. GetDashboardKPIs

```
Actor (ADMIN)        Frontend           DashboardController GetDashboardKPIsUseCase  BookRepository
    │                  │                    │                    │                      │
    │                  │  GET /dashboard/kpis                   │                      │
    │                  │──────────────────►│                    │                      │
    │                  │                    │                    │                      │
    │                  │                    │  AuthGuard + AdminGuard                  │
    │                  │                    │                    │                      │
    │                  │                    │  execute()         │                      │
    │                  │                    │───────────────────►│                      │
    │                  │                    │                    │                      │
    │                  │                    │                    │  findAll()            │
    │                  │                    │                    │─────────────────────►│
    │                  │                    │                    │                      │
    │                  │                    │                    │  ← Book[]            │
    │                  │                    │                    │◄─────────────────────│
    │                  │                    │                    │                      │
    │                  │                    │                    │  Calcular KPIs:      │
    │                  │                    │                    │  - totalBooks        │
    │                  │                    │                    │  - totalPhysicalStock│
    │                  │                    │                    │  - booksByStatus     │
    │                  │                    │                    │  - lowStockBooks     │
    │                  │                    │                    │  - outOfStockBooks   │
    │                  │                    │                    │  - discontinedBooks  │
    │                  │                    │                    │  - recentMovements   │
    │                  │                    │                    │                      │
    │                  │                    │  ← KPIs DTO       │                      │
    │                  │                    │◄───────────────────│                      │
    │                  │                    │                    │                      │
    │                  │  ← 200 KPIs       │                    │                      │
    │                  │◄───────────────────│                    │                      │
    │                  │                    │                    │                      │
    │  Render charts   │                    │                    │                      │
    │◄─────────────────│                    │                    │                      │
```

**KPIs calculados** (5 KPIs específicos del spec):
- `totalInventoryValue`: valor total del inventario (solo libros PHYSICAL, suma de price * stock)
- `alertIndex`: total de libros en estado LOW_STOCK + OUT_OF_STOCK
- `booksByCategory`: distribución por categoría (para gráfico pastel)
- `formatVsStock`: comparativa de stock entre TAPA DURA y TAPA BLANDA (para gráfico barras)
- `ageHistogram`: histograma de edad del catálogo basado en `publicationDate` (para gráfico de edad)

**Filtros aplicables** (desde query params): `author`, `category`, `priceMin`, `priceMax`
Los filtros actualizan tanto la tabla de libros como los gráficos del dashboard reactivamente.

**Nota**: Los KPIs se calculan en el caso de uso desde los Books. No hay una tabla de agregados precalculados (simplicidad del dominio). Para optimización futura, se podría cachear.
