# API Contract — Endpoints Definitivos

## Base URL

```
http://localhost:3000/api
```

## Autenticación

Todos los endpoints protegidos requieren header:
```
Authorization: Bearer <accessToken>
```

El token JWT se obtiene mediante `POST /api/auth/login`.

---

## Endpoints

### 1. Auth — Register

```
POST /api/auth/register
```

**Auth**: No requiere

**Request Body**:
```json
{
  "email": "admin@example.com",
  "password": "Str0ng!Pass#2026"
}
```

**Validation Rules**:
- `email`: formato email válido, único
- `password`: mínimo 8 caracteres, máximo 100, al menos 1 mayúscula, 1 minúscula, 1 número

**Response 201**:
```json
{
  "id": "uuid",
  "email": "admin@example.com",
  "role": "ADMIN",
  "createdAt": "2026-06-22T10:00:00Z"
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 400 | validation-error | Email inválido o password débil |
| 409 | email-already-exists | El email ya está registrado |

---

### 2. Auth — Login

```
POST /api/auth/login
```

**Auth**: No requiere

**Request Body**:
```json
{
  "email": "admin@example.com",
  "password": "Str0ng!Pass#2026"
}
```

**Response 200**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 401 | invalid-credentials | Email o password incorrectos |
| 400 | validation-error | Formato inválido |

---

### 3. Books — List

```
GET /api/books?page=1&limit=10&status=AVAILABLE&stockType=PHYSICAL&search=harry&sortBy=title&sortOrder=asc
```

**Auth**: Requiere JWT + ADMIN

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `page` | number | No | 1 | Número de página |
| `limit` | number | No | 10 | Items por página (max 100) |
| `status` | BookStatus | No | — | Filtrar por estado |
| `stockType` | StockType | No | — | Filtrar por tipo de stock |
| `search` | string | No | — | Búsqueda por título o autor (case-insensitive partial) |
| `sortBy` | string | No | `title` | Campo de ordenamiento (`title`, `price`, `stock`, `createdAt`) |
| `sortOrder` | asc/desc | No | `asc` | Dirección de ordenamiento |

**Response 200**:
```json
{
  "data": [
    {
      "id": "uuid",
      "isbn": "9780132350884",
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "category": "Programación",
      "price": 39.99,
      "stock": 15,
      "stockType": "PHYSICAL",
      "format": "PAPERBACK",
      "status": "AVAILABLE",
      "publicationDate": "2008-08-01",
      "createdAt": "2026-06-22T10:00:00Z",
      "updatedAt": "2026-06-22T10:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 401 | unauthorized | Token no proporcionado o inválido |
| 403 | forbidden | No tiene permisos de ADMIN |

---

### 4. Books — Get by ID

```
GET /api/books/:id
```

**Auth**: Requiere JWT + ADMIN

**Path Parameters**:
| Parameter | Type | Description |
|---|---|---|
| `id` | UUID (v4) | ID del libro |

**Response 200**: Mismo formato que item de lista, pero incluye:
```json
{
  "id": "uuid",
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "price": 39.99,
  "stock": 15,
  "stockType": "PHYSICAL",
  "format": "PAPERBACK",
  "status": "AVAILABLE",
  "createdAt": "2026-06-22T10:00:00Z",
  "updatedAt": "2026-06-22T10:00:00Z",
  "stockMovements": [
    {
      "movementId": "uuid",
      "previousStock": 3,
      "newStock": 15,
      "type": "PHYSICAL",
      "reason": "Restock from distributor",
      "timestamp": "2026-06-22T11:00:00Z"
    }
  ]
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 404 | book-not-found | Libro no encontrado |
| 401 | unauthorized | Token inválido |

---

### 5. Books — Create

```
POST /api/books
```

**Auth**: Requiere JWT + ADMIN

**Request Body**:
```json
{
  "isbn": "9780132350884",
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "category": "Programación",
  "price": 39.99,
  "stock": 15,
  "stockType": "PHYSICAL",
  "format": "PAPERBACK",
  "publicationDate": "2008-08-01"
}
```

**Validation Rules**:
- `isbn`: string, 13 dígitos con checksum módulo 10 (ISBN-13), obligatorio (BR20)
- `title`: string, 1-255 caracteres, obligatorio
- `author`: string, 1-255 caracteres, obligatorio (BR13)
- `category`: string, 1-100 caracteres, obligatorio
- `price`: number, > 0, máximo 2 decimales (BR01, BR15). Si DIGITAL, máximo 25.00
- `stock`: number, >= 0 si PHYSICAL, ignorado si DIGITAL (se fuerza a 9999) (BR02, BR03)
- `stockType`: enum PHYSICAL|DIGITAL, obligatorio
- `format`: enum HARDCOVER|PAPERBACK|EBOOK, obligatorio
- `publicationDate`: string (ISO date), obligatorio

**Response 201**: Mismo que get by ID (sin stockMovements)

**Errors**:
| Status | Type | Description |
|---|---|---|
| 400 | validation-error | Datos inválidos (precio <= 0, stock negativo, etc.) |
| 400 | invalid-price | BR01: price must be > 0 |
| 400 | invalid-stock | BR02/BR03: stock constraints violated |
| 401 | unauthorized | Token inválido |
| 403 | forbidden | No ADMIN |

---

### 6. Books — Update

```
PUT /api/books/:id
```

**Auth**: Requiere JWT + ADMIN

**Path Parameters**: `id` (UUID)

**Request Body**:
```json
{
  "title": "Clean Code (2nd Edition)",
  "author": "Robert C. Martin",
  "category": "Programación",
  "price": 44.99,
  "format": "HARDCOVER",
  "publicationDate": "2012-06-15"
}
```

**Campos actualizables**: `title`, `author`, `category`, `price`, `format`, `publicationDate`
**Campos NO actualizables**: `stock` (usar PATCH /books/:id/stock), `status` (automático), `stockType` (inmutable después de creación), `isbn` (inmutable)

**Response 200**: Libro actualizado (mismo formato que get by ID)

**Errors**:
| Status | Type | Description |
|---|---|---|
| 404 | book-not-found | Libro no encontrado |
| 409 | book-discontinued | No se puede modificar un libro DISCONTINUED (BR09) |
| 400 | validation-error | Datos inválidos |
| 401 | unauthorized | Token inválido |
| 403 | forbidden | No ADMIN |

---

### 7. Books — Delete

```
DELETE /api/books/:id
```

**Auth**: Requiere JWT + ADMIN

**Response 204**: No content

**Errors**:
| Status | Type | Description |
|---|---|---|
| 404 | book-not-found | Libro no encontrado |
| 401 | unauthorized | Token inválido |
| 403 | forbidden | No ADMIN |

---

### 8. Books — Update Stock

```
PATCH /api/books/:id/stock
```

**Auth**: Requiere JWT + ADMIN

**Path Parameters**: `id` (UUID)

**Request Body**:
```json
{
  "quantity": 10,
  "reason": "Restock from distributor"
}
```

**Validation Rules**:
- `quantity`: number, entero, >= 0, obligatorio
- `reason`: string, 1-255 caracteres, obligatorio

**Reglas de negocio aplicadas**:
- BR09: Si book está DISCONTINUED → error 409
- BR10: Solo PHYSICAL books pueden modificar stock
- BR11: newStock >= 0
- BR04-BR07: Recalcular status automáticamente
- BR12: Registrar StockMovement en historial

**Cálculo**: `newStock = currentStock + quantity` (quantity puede ser 0, pero no negativo — para decrementar se usa quantity menor que la resta necesaria si se requiriera, o se pide un delta explícito).

**Discusión de diseño**: Elegimos `quantity` como delta (no valor absoluto). El caso de uso suma `quantity` al stock actual. Para decrementar, el frontend enviaría `quantity: -3`. La validación de resultado `newStock >= 0` se hace en dominio.

**Response 200**:
```json
{
  "id": "uuid",
  "isbn": "9780132350884",
  "title": "Clean Code",
  "stock": 13,
  "status": "AVAILABLE",
  "stockMovements": [
    {
      "movementId": "uuid",
      "bookId": "uuid",
      "previousStock": 3,
      "newStock": 13,
      "type": "PHYSICAL",
      "reason": "Restock from distributor",
      "timestamp": "2026-06-22T11:00:00Z"
    }
  ]
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 400 | invalid-stock | BR11: stock resultante < 0 |
| 400 | digital-stock | BR10: no se puede modificar stock de libro digital |
| 404 | book-not-found | Libro no encontrado |
| 409 | book-discontinued | BR09: libro discontinuado |
| 401 | unauthorized | Token inválido |
| 403 | forbidden | No ADMIN |

---

### 9. Books — Discontinue

```
PATCH /api/books/:id/discontinue
```

**Auth**: Requiere JWT + ADMIN

**Path Parameters**: `id` (UUID)

**Request Body**: No requiere cuerpo

**Reglas**:
- BR08: Solo ADMIN puede discontinuar
- BR09: DISCONTINUED es terminal — una vez en este estado, no se puede modificar ni reactivar

**Response 200**:
```json
{
  "id": "uuid",
  "status": "DISCONTINUED",
  "updatedAt": "2026-06-22T12:00:00Z"
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 404 | book-not-found | Libro no encontrado |
| 401 | unauthorized | Token inválido |
| 403 | forbidden | No ADMIN |

---

### 10. Dashboard — Get KPIs

```
GET /api/dashboard/kpis
```

**Auth**: Requiere JWT + ADMIN

**Query Parameters**: Ninguno

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `author` | string | No | — | Filtrar por autor (exact match) |
| `category` | string | No | — | Filtrar por categoría (exact match) |
| `priceMin` | number | No | — | Precio mínimo |
| `priceMax` | number | No | — | Precio máximo |

**Response 200**:
```json
{
  "totalInventoryValue": 48750.50,
  "alertIndex": 13,
  "booksByCategory": [
    { "category": "Programación", "count": 15 },
    { "category": "Arquitectura", "count": 10 },
    { "category": "Bases de Datos", "count": 8 }
  ],
  "formatVsStock": [
    { "format": "TAPA_DURA", "stock": 320, "bookCount": 18 },
    { "format": "TAPA_BLANDA", "stock": 680, "bookCount": 25 }
  ],
  "ageHistogram": [
    { "range": "0-1 años", "count": 12 },
    { "range": "1-3 años", "count": 18 },
    { "range": "3-5 años", "count": 8 },
    { "range": "5+ años", "count": 7 }
  ],
  "updatedAt": "2026-06-22T12:00:00Z"
}
```

**Errors**:
| Status | Type | Description |
|---|---|---|
| 401 | unauthorized | Token inválido |
| 403 | forbidden | No ADMIN |

---

## Resumen de Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | No | Registrar usuario ADMIN |
| POST | `/api/auth/login` | No | Iniciar sesión |
| GET | `/api/books` | JWT+ADMIN | Listar libros (paginado, filtros) |
| GET | `/api/books/:id` | JWT+ADMIN | Obtener libro por ID (con movimientos) |
| POST | `/api/books` | JWT+ADMIN | Crear libro |
| PUT | `/api/books/:id` | JWT+ADMIN | Actualizar libro (excepto stock/status) |
| DELETE | `/api/books/:id` | JWT+ADMIN | Eliminar libro |
| PATCH | `/api/books/:id/stock` | JWT+ADMIN | Actualizar stock (delta) |
| PATCH | `/api/books/:id/discontinue` | JWT+ADMIN | Discontinuar libro (terminal) |
| GET | `/api/dashboard/kpis` | JWT+ADMIN | KPIs del dashboard |
