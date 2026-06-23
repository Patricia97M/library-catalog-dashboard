# Plan de Implementación (Fases 2-7)

## Premisa

Este plan asume que la **Fase 0 (Domain Discovery)** y **Fase 1 (Diseño)** ya han sido completadas. El modelo de dominio ha sido validado y los ADRs aprobados.

El orden sigue el principio **Domain → Application → Infrastructure → Frontend → DevOps**, maximizando la testabilidad del dominio en cada paso.

> **Estado actual**: ✅ Fase 2 (Domain) y Fase 3 (Application) completadas.  
> **Siguiente**: Fase 4 (Infrastructure: repos, controladores, guards, filters, módulos).

---

## Fase 2: Backend — Dominio (✅ COMPLETADA)

### Objetivo
Establecer el dominio puro con TypeScript estricto, sin dependencias externas.

### Artefactos creados (25 archivos)

**Estructura Layer-First** en `backend/src/domain/`:
```
domain/
  book/
    entities/
      book.entity.ts
      stock-movement.entity.ts
    value-objects/
      book-id.ts
      isbn.ts
      price.ts
      stock.ts
    enums/
      book-status.enum.ts
      stock-type.enum.ts
      format.enum.ts
    services/
      book-domain.service.ts
    ports/
      book-repository.interface.ts
      stock-movement-repository.interface.ts
  user/
    entities/
      user.entity.ts
    value-objects/
      user-id.ts
      email.ts
    enums/
      role.enum.ts
    ports/
      user-repository.interface.ts
      password-hasher.interface.ts
      token-service.interface.ts
  analytics/
    ports/
      analytics-repository.interface.ts
  shared/
    errors/
      domain.error.ts (base)
      book-not-found.error.ts
      invalid-isbn.error.ts
      invalid-price.error.ts
      invalid-stock.error.ts
      digital-stock.error.ts
      book-discontinued.error.ts
      invalid-email.error.ts
      invalid-credentials.error.ts
      email-already-exists.error.ts
    value-objects/
      aggregate-root.ts
    constants.ts
```

### Decisiones clave implementadas
- DIGITAL stock = 9999 (forzado en `Stock.create()`)
- DIGITAL max price = 25.00 (validado en `Book.create()`)
- ISBN-13 con checksum módulo 10 en `ISBN.create()`
- `Book.create()` como factory method estático
- `assertNotDiscontinued()` como guard en todos los command methods
- `updateStock()` bloqueado para DIGITAL (lanza `DigitalStockError`)
- StockMovement como entidad independiente (no colección interna)
- Todos los VOs con creación validada (no setters públicos)
- Errores de dominio extienden `DomainError`

---

## Fase 3: Backend — Aplicación / Casos de Uso (✅ COMPLETADA)

### Objetivo
Implementar casos de uso que orquestan la lógica de dominio con DTOs tipados.

### Artefactos creados (20 archivos)

**Estructura** en `backend/src/application/`:
```
application/
  book/
    use-cases/
      create-book.use-case.ts
      get-book.use-case.ts
      list-books.use-case.ts
      update-book.use-case.ts
      delete-book.use-case.ts
      update-stock.use-case.ts
      discontinue-book.use-case.ts
    dtos/
      create-book.dto.ts
      update-book.dto.ts
      update-stock.dto.ts
      book-response.dto.ts
      book-list-response.dto.ts
    mappers/
      book.mapper.ts
  auth/
    use-cases/
      register.use-case.ts
      login.use-case.ts
    dtos/
      register.dto.ts
      login.dto.ts
      auth-response.dto.ts
  dashboard/
    use-cases/
      get-dashboard-kpis.use-case.ts
    dtos/
      kpi-response.dto.ts
  common/
    dtos/
      pagination.dto.ts
```

### Detalle de casos de uso
| Use Case | Input | Output | Puerto(s) requerido(s) |
|---|---|---|---|
| CreateBook | CreateBookDto | BookResponseDto | BookRepository |
| GetBook | bookId | BookResponseDto | BookRepository |
| ListBooks | filters, pagination | BookListResponseDto | BookRepository |
| UpdateBook | bookId, UpdateBookDto | BookResponseDto | BookRepository |
| DeleteBook | bookId | void | BookRepository |
| UpdateStock | bookId, quantity, reason | BookResponseDto | BookRepository, StockMovementRepository |
| DiscontinueBook | bookId | BookResponseDto | BookRepository |
| Register | RegisterDto | AuthResponseDto | UserRepository, PasswordHasher |
| Login | LoginDto | AuthResponseDto | UserRepository, PasswordHasher, TokenService |
| GetDashboardKPIs | filters (author, category, priceMin, priceMax) | KpiResponseDto | BookRepository |

### KPIs del Dashboard (5 específicos del spec)
- `totalInventoryValue`: valor total del inventario físico (price * stock)
- `alertIndex`: LOW_STOCK + OUT_OF_STOCK count
- `booksByCategory`: distribución por categoría (pie chart)
- `formatVsStock`: comparativa TAPA_DURA vs TAPA_BLANDA (bar chart)
- `ageHistogram`: histograma por publicationDate

---

## Fase 4: Backend — Infraestructura (⬜ PENDIENTE)

### Objetivo
Implementar in-memory repositories, controladores NestJS, guards JWT/Admin, filters RFC7807, módulos y DI wiring.

### Pasos

| # | Tarea | Artefacto | Depende de |
|---|---|---|---|
| 4.1 | Implementar `InMemoryBookRepository` | `infrastructure/persistence/in-memory/in-memory-book.repository.ts` | Fase 2 (ports) |
| 4.2 | Implementar `InMemoryUserRepository` | `infrastructure/persistence/in-memory/in-memory-user.repository.ts` | Fase 2 (ports) |
| 4.3 | Implementar `InMemoryStockMovementRepository` | `infrastructure/persistence/in-memory/in-memory-stock-movement.repository.ts` | Fase 2 (ports) |
| 4.4 | Implementar `BcryptPasswordHasher` | `infrastructure/auth/bcrypt-password-hasher.service.ts` | Fase 2 (port) |
| 4.5 | Implementar `JwtTokenService` | `infrastructure/auth/jwt-token.service.ts` | Fase 2 (port) |
| 4.6 | Implementar `GlobalExceptionFilter` (DomainError → RFC7807) | `infrastructure/http/filters/global-exception.filter.ts` | Fase 2 (errors) |
| 4.7 | Implementar `JwtAuthGuard` | `infrastructure/http/guards/jwt-auth.guard.ts` | 4.5 |
| 4.8 | Implementar `AdminGuard` | `infrastructure/http/guards/admin.guard.ts` | — |
| 4.9 | Configurar `main.ts` (ValidationPipe, Swagger, CORS) | `src/main.ts` | — |
| 4.10 | Implementar `BooksController` (todos los endpoints) | `infrastructure/http/controllers/books.controller.ts` | Fase 3 (use cases) |
| 4.11 | Implementar `AuthController` | `infrastructure/http/controllers/auth.controller.ts` | Fase 3 |
| 4.12 | Implementar `DashboardController` | `infrastructure/http/controllers/dashboard.controller.ts` | Fase 3 |
| 4.13 | Configurar módulos: `BookModule`, `AuthModule`, `DashboardModule`, `AppModule` | `infrastructure/modules/` | 4.1-4.12 |
| 4.14 | **Tests e2e** de todos los endpoints | `test/e2e/` | 4.10-4.13 |

### Criterios de aceptación
- Todos los repositorios in-memory implementan completamente las interfaces de domain.
- `GlobalExceptionFilter` captura `DomainError` y responde RFC7807.
- `JwtAuthGuard` + `AdminGuard` protegen endpoints correctamente.
- Controladores delgados (solo reciben request, llaman use case, retornan DTO).
- `main.ts` arranca con Swagger en `/api/docs`.
- Pruebas e2e pasan.

---

## Fase 5: Frontend (⬜ PENDIENTE)

### Objetivo
Implementar la aplicación React con feature-folders, RTK Query, dashboard analítico con chart wrappers.

### Pasos

| # | Tarea | Artefacto |
|---|---|---|
| 5.1 | Inicializar proyecto con Vite + React + TypeScript | `frontend/` |
| 5.2 | Configurar TailwindCSS, ESLint, Prettier | Config files |
| 5.3 | Configurar Redux Toolkit store con RTK Query middleware | `src/store/index.ts` |
| 5.4 | Implementar `authApi`, `authSlice`, `useAuth`, LoginPage, RegisterPage, ProtectedRoute | `features/auth/` |
| 5.5 | Implementar `booksApi` (RTK Query con tags), `booksUiSlice`, `useBooks` | `features/books/` |
| 5.6 | Implementar componentes Books: BookListPage, BookDetailPage, BookCreatePage, BookEditPage, BookForm, BookCard, BookFilters, StockUpdateDialog, DiscontinueDialog, StockMovementsTable, BookStatusBadge | `features/books/components/` |
| 5.7 | Implementar `dashboardApi`, `dashboardSlice`, `useDashboard` | `features/dashboard/` |
| 5.8 | Implementar **chart wrappers** (ChartContainer, BarChartWrapper, PieChartWrapper) encapsulando react-plotly.js | `shared/charts/` |
| 5.9 | Implementar componentes Dashboard: DashboardPage, KPICards, CategoryPieChart, FormatBarChart, AgeHistogramChart, BookFiltersBar | `features/dashboard/components/` |
| 5.10 | Implementar componentes compartidos: Layout, Sidebar, Header, LoadingSpinner, ErrorAlert, Pagination, ConfirmDialog, StatusBadge | `shared/components/` |
| 5.11 | Configurar React Router con lazy-loading | `router/` |
| 5.12 | Tests de componentes críticos | `test/` |

### Criterios de aceptación
- Layout completo con sidebar navegable.
- CRUD de libros funcional con formularios validados (ISBN-13, price, stock).
- Stock update con diálogo modal; discontinue con confirmación.
- Dashboard con 5 KPIs del spec: inventory value, alert index, category pie, format bar, age histogram.
- Filtros (author, category, price range) actualizan tabla y charts reactivamente.
- Gráficos encapsulados en wrappers (cambio de librería sin modificar dashboard).
- RTK Query maneja loading/error states.

---

## Fase 6: Docker y DevOps (⬜ PENDIENTE)

### Objetivo
Contenerizar backend y frontend con Docker multi-stage y Docker Compose.

### Pasos

| # | Tarea | Artefacto |
|---|---|---|
| 6.1 | Crear `backend/Dockerfile` multi-stage (build + production) | `backend/Dockerfile` |
| 6.2 | Crear `frontend/Dockerfile` multi-stage (build + nginx) | `frontend/Dockerfile` |
| 6.3 | Crear `frontend/nginx.conf` (SPA routing, proxy reverso a backend) | `frontend/nginx.conf` |
| 6.4 | Crear `docker-compose.yml` con servicios: backend, frontend | `docker-compose.yml` |
| 6.5 | Configurar variables de entorno en docker-compose | `docker-compose.yml` |
| 6.6 | Probar `docker compose up --build` | — |

### Criterios de aceptación
- `docker compose up --build` levanta backend en `localhost:3000` y frontend en `localhost:80`.
- Frontend proxy reversa peticiones `/api` al backend.
- Imágenes Docker optimizadas (multi-stage, producción).

---

## Fase 7: QA y Revisión Final (⬜ PENDIENTE)

### Objetivo
Validación completa del sistema: BRs, arquitectura, seguridad, Docker.

### Pasos

| # | Tarea | Responsable |
|---|---|---|
| 7.1 | Revisar cumplimiento de todos los BR | qa-agent |
| 7.2 | Validar arquitectura: dependencias correctas entre capas | technical-reviewer-agent |
| 7.3 | Revisar seguridad: JWT, bcrypt, validación, RFC7807 | security-agent |
| 7.4 | Validar frontend: feature-folders, wrappers, rendimiento | technical-reviewer-agent |
| 7.5 | Validar Docker: multi-stage, compose, portabilidad | technical-reviewer-agent |
| 7.6 | Emitir veredicto final | technical-reviewer-agent |

### Criterios de aceptación final
- Todos los BR implementados correctamente.
- Clean Architecture respetada (domain sin dependencias externas).
- InMemoryRepository reemplazable por PostgreSQL sin modificar domain/application.
- Frontend sin acoplamiento a librerías externas de gráficos.
- `docker compose up --build` funciona sin configuración manual.
- Código TypeScript strict, sin `any` ni `ts-ignore`.
- Todos los errores siguen RFC7807.
- Sistema completo funcional y evaluable.

---

## Diagrama de Dependencias entre Fases

```
Fase 2 (Domain) ──► Fase 3 (Application)
                              │
                              ▼
                     Fase 4 (Infrastructure)
                        │           │
                        ▼           ▼
                   Fase 5 (Frontend)   Fase 6 (Docker)
                        │               │
                        └───────┬───────┘
                                ▼
                        Fase 7 (QA + Revisión)
```

## Estado Actual

| Fase | Estado | Archivos |
|---|---|---|
| Fase 0: Domain Discovery | ✅ Completada | ADRs, análisis |
| Fase 1: Diseño | ✅ Completada | ADRs, diagramas, API contract, plan |
| Fase 2: Domain | ✅ Completada | 25 archivos en `backend/src/domain/` |
| Fase 3: Application | ✅ Completada | 20 archivos en `backend/src/application/` |
| Fase 4: Infrastructure | ⬜ Pendiente | Repos, controllers, guards, modules |
| Fase 5: Frontend | ⬜ Pendiente | React + Vite + RTK Query |
| Fase 6: Docker | ⬜ Pendiente | Multi-stage, docker-compose |
| Fase 7: QA | ⬜ Pendiente | Validación final |
