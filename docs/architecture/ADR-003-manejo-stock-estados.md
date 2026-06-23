# ADR-003: Manejo de Stock y Estados

## Estado
Aprobado

## Contexto
El sistema gestiona stock físico y digital. Calcula el estado del libro según el stock. Permite descontinuación manual por ADMIN. El threshold de LOW_STOCK es configurable. Hay que decidir si el stock se materializa o se deriva de movimientos.

## Decisiones

### 1. Stock Materializado como Source of Truth

**Decisión**: El stock se almacena explícitamente (materializado). No se deriva de movimientos.

**Reglas**:
- `PHYSICAL` stock: `number >= 0` (BR02).
- `DIGITAL` stock: siempre `9999` (BR03). No se permite otro valor.
- `StockMovement` es historial, no event sourcing (BR12).

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| **Stock materializado** (elegida) | Lectura rápida; source of truth claro | Requiere sincronización con movimientos |
| Stock derivado de movimientos | Trazabilidad total | Lectura lenta; BR12 dice "no event sourcing" |

**Consecuencias**:
- Positivas: Lectura O(1). Simple.
- Negativas: Los movimientos son solo traza, no fuente de verdad.

---

### 2. Máquina de Estados Explícita (BookStatus)

**Decisión**: `BookStatus` se calcula automáticamente en la entidad `Book`.

**Definición de la máquina**:

```
                          ┌──────────────────────────────┐
                          │         AVAILABLE            │
                          │   (stock > threshold)        │
                          └──────────┬───────────────────┘
                                     │ stock <= threshold AND > 0
                                     ▼
                          ┌──────────────────────────────┐
                          │         LOW_STOCK            │
                          │   (0 < stock <= threshold)   │
                          └──────────┬───────────────────┘
                                     │ stock = 0
                                     ▼
                          ┌──────────────────────────────┐
                          │       OUT_OF_STOCK           │
                          │     (stock = 0)              │
                          └──────────────────────────────┘

Cualquier estado (mediante acción ADMIN):
                          ┌──────────────────────────────┐
                          │       DISCONTINUED           │
                          │     (manual, terminal)       │
                          └──────────────────────────────┘

            DIGITAL (stockType = DIGITAL) → SIEMPRE AVAILABLE
            (independientemente de cualquier stock)
```

**Reglas de transición**:
- BR04: `stock > threshold` → `AVAILABLE`
- BR05: `0 < stock <= threshold` → `LOW_STOCK`
- BR06: `stock = 0` → `OUT_OF_STOCK`
- BR07: `DIGITAL` → `AVAILABLE` (sobrescribe cualquier lógica anterior)
- BR08: `DISCONTINUED` se asigna solo manualmente por ADMIN
- BR09: `DISCONTINUED` es terminal (no se puede cambiar a otro estado) y read-only total

**Reglas DIGITAL adicionales**:
- BR03a: Precio máximo 25.00. `Book.create()` lanza `InvalidPriceError` si `price > 25.00`.
- BR20: ISBN-13 obligatorio con checksum módulo 10.

**Implementación actual**:
```typescript
class Book {
  static create(props: BookCreateProps): Book {
    if (props.stockType === StockType.DIGITAL && props.price.value > 25.0) {
      throw new InvalidPriceError('DIGITAL max price is 25.00');
    }
    ISBN.create(props.isbn);
  }

  private computeStatus(): BookStatus {
    if (this.status === BookStatus.DISCONTINUED) return BookStatus.DISCONTINUED;
    if (this.stockType === StockType.DIGITAL) return BookStatus.AVAILABLE;
    if (this.stock === 0) return BookStatus.OUT_OF_STOCK;
    if (this.stock <= this.lowStockThreshold) return BookStatus.LOW_STOCK;
    return BookStatus.AVAILABLE;
  }

  updateStock(newStock: number, reason: string): void {
    this.assertNotDiscontinued();
    this.assertPhysicalStock();
    Stock.create(this.stockType, newStock);
    this.stock = newStock;
    this.status = this.computeStatus();
  }

  discontinue(): void {
    this.status = BookStatus.DISCONTINUED;
  }
}

class Stock {
  static create(type: StockType, value: number): Stock {
    if (type === StockType.DIGITAL) return new Stock(9999);
    if (!Number.isInteger(value) || value < 0) {
      throw new InvalidStockError('Physical stock must be >= 0');
    }
    return new Stock(value);
  }
}
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Estado derivado en cada consulta | Sin redundancia | Lógica dispersa; riesgo de inconsistencia |
| **Máquina de estados en entidad** (elegida) | Consistencia garantizada | Estado almacenado (redundancia controlada) |
| State Machine externa | Visualizable | Dependencia externa en dominio; viola Clean Architecture |

**Consecuencias**:
- Positivas: Estado siempre consistente con stock. Transiciones explícitas y testeables.
- Negativas: DISCONTINUED requiere override manual (no se recalcula automáticamente).

---

### 3. DISCONTINUED como Override Manual y Terminal

**Decisión**: `DISCONTINUED` solo lo asigna un ADMIN. Es terminal: no se puede modificar ni reactivar.

**Reglas**:
- BR08: Solo ADMIN puede discontinuar.
- BR09: DISCONTINUED es read-only total. Cualquier `updateStock()` o `updatePrice()` lanza error.
- BR09: No se recalcula automáticamente.

**Implementación**:
```typescript
class Book {
  discontinue(): void {
    this.status = BookStatus.DISCONTINUED; // Desde cualquier estado
  }

  private assertNotDiscontinued(): void {
    if (this.status === BookStatus.DISCONTINUED) {
      throw new BookDiscontinuedError();
    }
  }
}
```

**Transición permitida**:
```
CUALQUIER ESTADO ──[ADMIN discontinue()]──→ DISCONTINUED (terminal)
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| DISCONTINUED reversible | Flexibilidad | Complejidad; BR09 dice terminal |
| **DISCONTINUED terminal** (elegida) | Simple, cumple BR09 | No permite reactivación (no requerida) |

**Consecuencias**:
- Positivas: Simple. Cumple BR08-BR09 exactamente.
- Negativas: Si se requiere reactivación en el futuro, hay que modificar la entidad.

---

### 4. LOW_STOCK Threshold Configurable por ENV

**Decisión**: Variable de entorno `LOW_STOCK_THRESHOLD`. Default `5`.

**Flujo**:
```
env LOW_STOCK_THRESHOLD=5
  → Infrastructure lee variable
    → ConfigService
      → Se inyecta en UseCase o BookFactory
        → Se pasa a Book.computeStatus()
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Threshold hardcodeado | Simple | Viola BR16 (debe ser configurable) |
| Threshold por libro en BD | Flexible | Complejidad innecesaria; BR16 pide ENV global |
| **Threshold por ENV** (elegida) | Configurable sin cambiar código | Global para todos los libros físicos |

**Consecuencias**:
- Positivas: Configurable sin cambiar código. Default sensato (5).
- Negativas: Aplica a todos los libros físicos por igual.

---

## Resumen de Decisiones

| Decisión | Opción Elegida | Justificación |
|---|---|---|
| Stock | Materializado | Lectura rápida; BR12 "no event sourcing" |
| Stock DIGITAL | Forzado a 9999 | Cumple BR03 |
| Precio DIGITAL | Máximo 25.00 | Regla de negocio |
| Estado | Máquina de estados en Book | Consistencia garantizada |
| DIGITAL status | Siempre AVAILABLE | Stock siempre es 9999 |
| DISCONTINUED | Manual ADMIN + Terminal | Cumple BR08-BR09 |
| LOW_STOCK threshold | ENV configurable (default 5) | Cumple BR16 |
