# library-catalog-dashboard

Panel de control integral para la gestión y el análisis del inventario de la biblioteca, desarrollado con NestJS, React, TypeScript, Redux Toolkit y Docker, siguiendo los principios de Clean Architecture + Hexagonal (Ports & Adapters).

---

## Arquitectura de Software

### Backend — Clean Architecture + Hexagonal

```
┌─────────────────────────────────────────────────────┐
│                  Infrastructure                      │
│  (Controllers, Guards, Filters, InMemoryRepos,       │
│   Auth/JWT, Modules de NestJS)                       │
├─────────────────────────────────────────────────────┤
│                  Application                         │
│  (Use Cases, DTOs, Mappers)                          │
├─────────────────────────────────────────────────────┤
│                  Domain                              │
│  (Entities, Value Objects, Enums, Ports, Services)   │
└─────────────────────────────────────────────────────┘
```

**Principios aplicados:**

1. **Dominio puro**: La capa `domain/` no tiene dependencias de NestJS ni de librerías externas. Solo TypeScript puro. Contiene entidades (Book, User, StockMovement), Value Objects inmutables (ISBN, Price, Stock, Email, BookId, UserId), puertos/interfaces (BookRepository, etc.) y servicios de dominio puros (book-status.service).

2. **Aplicación como coordinador**: La capa `application/` depende solo del dominio. Los Use Cases son funciones factory que reciben interfaces de puertos, coordinan la lógica de negocio y devuelven DTOs.

3. **Infraestructura desacoplada**: La capa `infrastructure/` implementa los puertos definidos en dominio. Los controladores REST, guards JWT, filtros de error, y repositorios en memoria son adaptadores intercambiables. Migrar a PostgreSQL/Prisma solo requiere escribir un nuevo adaptador sin tocar dominio ni aplicación.

**Patrones de diseño:**

- **Repository Pattern**: Abstracción completa del acceso a datos.
- **Value Object Pattern**: Objetos inmutables con validación de negocio.
- **Dependency Injection**: Inversión de control mediante el DI de NestJS.
- **Factory Functions**: Use Cases como closures que reciben dependencias.

### Frontend — Feature-First + Domain-Driven UI

```
src/
├── api/              # RTK Query base configuration
├── components/       # Layout, ProtectedRoute
├── features/
│   ├── auth/         # Auth feature (login, register)
│   ├── books/        # Books feature (CRUD, list, detail)
│   └── dashboard/    # Dashboard feature (KPIs, charts, filters)
├── hooks/            # Custom hooks (useAuth)
├── router/           # React Router configuration
├── shared/
│   ├── charts/       # Chart wrappers (recharts abstraction)
│   └── components/   # Shared UI components
├── store/            # Redux store (auth slice)
├── types/            # TypeScript types/interfaces
└── utils/            # Utilities (error messages)
```

La librería de gráficos (recharts) está envuelta en componentes Wrapper propios (BarChartWrapper, PieChartWrapper) para evitar el acoplamiento directo del Dashboard a la API de la librería externa.

---

## Requisitos Técnicos

### Backend (NestJS + TypeScript)

- Clean Architecture con capas Domain / Application / Infrastructure
- Patrón Repositorio con implementación en memoria
- Reglas de negocio inmutables en la capa de dominio
- Validación estricta con `class-validator` + `class-transformer`
- Global Exception Filter con formato RFC 7807 (Problem Details)
- Documentación OpenAPI/Swagger
- Autenticación JWT con bcrypt (salt rounds: 12)
- Guards de autorización (JwtAuthGuard + AdminGuard)

### Frontend (React + TypeScript + Redux Toolkit)

- Feature-First organización de carpetas
- RTK Query para manejo de estado asíncrono
- Selectores memorizados con `createSelector` (Reselect)
- Lazy loading con `React.lazy` y `Suspense`
- Token JWT en cabeceras via `prepareHeaders` en baseApi
- Rutas protegidas con redirect a /login
- Dashboard analítico con 4 visualizaciones (KPI, pie, bar, histograma)

---

## Instrucciones de Ejecución

### Prerrequisitos

- Docker y Docker Compose instalados

### Levantar el entorno completo

```bash
docker compose up --build
```

Este comando construye y levanta ambos contenedores (backend y frontend) simultáneamente con sus redes de comunicación.

Al iniciar, el backend carga automaticamente datos de demo en memoria:

- Usuario administrador: `admin@example.com`
- Password: `Str0ng!Pass#2026`
- Catalogo inicial de libros: varios ejemplos con ISBN-13 validos y estados variados

Si reinicias los contenedores, el seed se vuelve a cargar porque la persistencia es en memoria.

### URLs del sistema

| Servicio        | URL                          |
| --------------- | ---------------------------- |
| Frontend (UI)   | http://localhost:80          |
| API REST        | http://localhost:80/api      |
| Swagger UI      | http://localhost:80/api/docs |
| Backend directo | http://localhost:3000        |

---

## Reglas de Negocio (Dominio)

1. **Estado del libro**: Calculado dinámicamente según stock y formato (`AVAILABLE`, `LOW_STOCK`, `OUT_OF_STOCK`, `DISCONTINUED`). No puede ser alterado por el cliente.
2. **Formato Digital**: Stock forzado a 9999, siempre `AVAILABLE`, precio máximo \$25.00.
3. **Precio mínimo**: Ningún libro puede registrarse con precio menor o igual a 0.
4. **Inmutabilidad DISCONTINUED**: Una vez descontinuado, se bloquean las mutaciones de stock, metadatos y eliminación.
5. **ISBN-13**: Validación de formato y checksum en el Value Object.

---

## Endpoints de la API

| Método | Ruta                         | Auth      | Descripción                        |
| ------ | ---------------------------- | --------- | ---------------------------------- |
| POST   | `/api/auth/register`         | No        | Registro de usuario administrador  |
| POST   | `/api/auth/login`            | No        | Inicio de sesión (devuelve JWT)    |
| GET    | `/api/books`                 | JWT+ADMIN | Listar libros (paginado, filtrado) |
| GET    | `/api/books/:id`             | JWT+ADMIN | Obtener libro por ID               |
| POST   | `/api/books`                 | JWT+ADMIN | Crear libro                        |
| PUT    | `/api/books/:id`             | JWT+ADMIN | Actualizar libro                   |
| DELETE | `/api/books/:id`             | JWT+ADMIN | Eliminar libro                     |
| PATCH  | `/api/books/:id/stock`       | JWT+ADMIN | Actualizar stock (delta)           |
| PATCH  | `/api/books/:id/discontinue` | JWT+ADMIN | Descontinuar libro (terminal)      |
| GET    | `/api/dashboard/kpis`        | JWT+ADMIN | KPIs del dashboard (con filtros)   |

### Dashboard KPIs

- **Valor Financiero Total**: Sumatoria de (precio × stock) de libros físicos
- **Índice de Alerta**: Conteo de títulos en estado `LOW_STOCK` + `OUT_OF_STOCK`
- **Distribución por Categoría**: Gráfico de dona
- **Stock por Formato**: Barras agrupadas (HARDCOVER vs PAPERBACK)
- **Antigüedad del Catálogo**: Histograma por año de publicación
