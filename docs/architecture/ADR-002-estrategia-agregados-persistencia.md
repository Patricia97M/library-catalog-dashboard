# ADR-002: Estrategia de Agregados y Persistencia

## Estado
Aprobado

## Contexto
Cómo se modelan y persisten las entidades del dominio. El sistema tiene Books con stock y un historial de movimientos (StockMovement). Se necesita consistencia entre el stock actual y los movimientos.

## Decisiones

### 1. Book como Aggregate Root

**Decisión**: `Book` es el Aggregate Root.

**Reglas**:
- `StockMovement` no existe sin un `Book`.
- Todo cambio de stock pasa por `Book.updateStock()`.
- `BookRepository` guarda y lee `Book` (incluye stock actual).
- `StockMovementRepository` es solo para consultas de historial. No permite modificar movimientos (solo append).
- `UpdateStockUseCase` llama a `bookRepository.save(book)` y `stockMovementRepository.save(movement)` en la misma operación.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| StockMovement como entidad independiente | Consultas flexibles | Rompe consistencia; permite modificar sin reglas de dominio |
| **StockMovement dentro del agregado Book** (elegida) | Consistencia garantizada | Consultas de historial requieren pasar por Book |

**Consecuencias**:
- Positivas: Consistencia garantizada. El repositorio solo persiste Book.
- Negativas: Para listar movimientos en dashboard hay que leer todos los Books o usar StockMovementRepository.

---

### 2. StockMovement como Colección Interna

**Decisión**: `StockMovement` es append-only. Nunca se actualiza ni elimina.

**Propiedades**: `movementId: string`, `bookId: BookId`, `previousStock: Stock`, `newStock: Stock`, `type: StockType`, `reason: string`, `timestamp: Date`.

Se persiste con `StockMovementRepository` para consultar desde dashboard sin cargar el aggregate `Book`.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Event Sourcing | Trazabilidad total | Overkill; demasiada complejidad |
| **Append-only log** (elegida) | Simple, consistente | No permite reconstruir estado desde eventos externos |

**Consecuencias**:
- Positivas: Historial de movimientos siempre sincronizado con el stock actual.
- Negativas: No aplica para sistemas que requieran event sourcing real.

---

### 3. Unit of Work para Consistencia Transaccional

**Decisión**: `UpdateStockUseCase` guarda book y movement por separado (sin Unit of Work). El caso de uso orquesta ambas operaciones.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| SQL transaction | Atomicidad real | Acopla dominio a DB; no funciona con InMemoryRepository |
| Optimistic concurrency | Performance | Complejidad; riesgo de inconsistencias |
| **Orquestado por UseCase** (elegida) | Simple, sin overengineering | Sin atomicidad real (futuro: transacción distribuida si es necesario) |

**Consecuencias**:
- Positivas: El caso de uso controla ambas operaciones sin depender del repositorio.
- Negativas: No hay atomicidad real entre book.save() y movement.save().

---

### 4. InMemoryRepository como Implementación Inicial

**Decisión**: `InMemoryBookRepository` con `Map<BookId, Book>` como implementación inicial.

**Motivación**:
- Desarrollar y probar dominio y aplicación sin BD.
- Cambiar a PostgreSQL = crear nueva clase en infrastructure/. Sin cambios en domain o application.

**Contrato de repositorios** (interfaces en domain):
```typescript
interface BookRepository {
  save(book: Book): Promise<void>;
  findById(id: BookId): Promise<Book | null>;
  findByIsbn(isbn: ISBN): Promise<Book | null>;
  findAll(filters?: BookFilters): Promise<Book[]>;
  delete(id: BookId): Promise<void>;
  existsByIsbn(isbn: ISBN): Promise<boolean>;
}

interface StockMovementRepository {
  save(movement: StockMovement): Promise<void>;
  findByBookId(bookId: BookId): Promise<StockMovement[]>;
  findAll(): Promise<StockMovement[]>;
}
```

**Transición a PostgreSQL**: Crear `PostgresBookRepository` con la misma interfaz. Cambiar el provider en el módulo NestJS. Cero cambios en domain o application.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| PostgreSQL desde el inicio | Realista | Ralentiza desarrollo; acopla tests a DB |
| SQLite en memoria | Persistencia real | Dependencia temprana de infraestructura |
| **InMemoryRepository** (elegida) | Testing sin setup; desarrollo aislado | Datos volátiles (hay que migrar a PostgreSQL después) |

**Consecuencias**:
- Positivas: Desarrollo rápido. Tests sin BD.
- Negativas: Hay que implementar PostgreSQL después.

---

## Diagrama de Consistencia Transaccional

```
┌─────────────────────────────────────────────────────┐
│                  UpdateStockUseCase                 │
│  (Application Layer)                                │
│                                                     │
│  1. book = bookRepository.findById(id)              │
│  2. book.updateStock(newStock, reason)              │
│     ├── valida BR10 (solo PHYSICAL)                │
│     ├── valida BR11 (newStock >= 0)                 │
│     ├── actualiza book.stock                        │
│     ├── recalcula book.status (BR04-BR07)           │
│     └── añade StockMovement                         │
│  3. bookRepository.save(book)  ← Unit of Work       │
│                                                     │
│  bookRepository.save() debe persistir:              │
│  ├── book (stock actualizado)                       │
│  └── stockMovements[] (nuevo movimiento)            │
└─────────────────────────────────────────────────────┘
```

## Resumen de Decisiones

| Decisión | Opción Elegida | Justificación |
|---|---|---|
| Aggregate Root | Book | StockMovement no existe sin Book |
| StockMovement | Repositorio propio | Consultas de dashboard sin cargar Book |
| Atomicidad | Orquestada por UseCase | Simple, sin overengineering |
| Implementación inicial | InMemoryRepository | Testing sin BD, desarrollo rápido |
| ISBN | Value Object con ISBN-13 + checksum | BR20: único por libro |
