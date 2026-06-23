# Estructura de Directorios (Layer-First)

## Backend (NestJS + Clean Architecture)

```
backend/
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── nest-cli.json
├── tsconfig.json              # strict: true, exactOptionalPropertyTypes: true
├── tsconfig.build.json
├── package.json
├── docker-entrypoint.sh
├── Dockerfile
├── README.md
│
├── src/
│   ├── main.ts                              # Bootstrap: ValidationPipe, Swagger, CORS, GlobalFilter
│   ├── app.module.ts                        # Módulo raíz
│   │
│   ├── domain/                              # ═══ CAPA 1: DOMINIO PURO (sin imports NestJS) ═══
│   │   ├── book/
│   │   │   ├── entities/
│   │   │   │   ├── book.entity.ts           # Aggregate Root
│   │   │   │   └── stock-movement.entity.ts # Entidad de auditoría
│   │   │   ├── value-objects/
│   │   │   │   ├── book-id.ts               # UUID v4
│   │   │   │   ├── isbn.ts                  # ISBN-13 con checksum
│   │   │   │   ├── price.ts                 # number > 0
│   │   │   │   └── stock.ts                 # PHYSICAL >= 0, DIGITAL = 9999
│   │   │   ├── enums/
│   │   │   │   ├── book-status.enum.ts      # AVAILABLE, LOW_STOCK, OUT_OF_STOCK, DISCONTINUED
│   │   │   │   ├── stock-type.enum.ts       # PHYSICAL, DIGITAL
│   │   │   │   └── format.enum.ts           # HARDCOVER, PAPERBACK, EBOOK
│   │   │   ├── services/
│   │   │   │   └── book-domain.service.ts   # Lógica de dominio transversal
│   │   │   └── ports/
│   │   │       ├── book-repository.interface.ts
│   │   │       └── stock-movement-repository.interface.ts
│   │   │
│   │   ├── user/
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   ├── value-objects/
│   │   │   │   ├── user-id.ts
│   │   │   │   └── email.ts
│   │   │   ├── enums/
│   │   │   │   └── role.enum.ts
│   │   │   └── ports/
│   │   │       ├── user-repository.interface.ts
│   │   │       ├── password-hasher.interface.ts
│   │   │       └── token-service.interface.ts
│   │   │
│   │   ├── analytics/
│   │   │   └── ports/
│   │   │       └── analytics-repository.interface.ts
│   │   │
│   │   └── shared/
│   │       ├── errors/
│   │       │   ├── domain.error.ts                   # Base DomainError
│   │       │   ├── book-not-found.error.ts
│   │       │   ├── invalid-isbn.error.ts
│   │       │   ├── invalid-price.error.ts
│   │       │   ├── invalid-stock.error.ts
│   │       │   ├── digital-stock.error.ts
│   │       │   ├── book-discontinued.error.ts
│   │       │   ├── invalid-email.error.ts
│   │       │   ├── invalid-credentials.error.ts
│   │       │   └── email-already-exists.error.ts
│   │       ├── value-objects/
│   │       │   └── aggregate-root.ts                 # Base class
│   │       └── constants.ts                          # DIGITAL_STOCK_VALUE = 9999, DIGITAL_MAX_PRICE = 25.0
│   │
│   ├── application/                          # ═══ CAPA 2: CASOS DE USO ═══
│   │   ├── book/
│   │   │   ├── use-cases/
│   │   │   │   ├── create-book.use-case.ts
│   │   │   │   ├── get-book.use-case.ts
│   │   │   │   ├── list-books.use-case.ts
│   │   │   │   ├── update-book.use-case.ts
│   │   │   │   ├── delete-book.use-case.ts
│   │   │   │   ├── update-stock.use-case.ts
│   │   │   │   └── discontinue-book.use-case.ts
│   │   │   ├── dtos/
│   │   │   │   ├── create-book.dto.ts
│   │   │   │   ├── update-book.dto.ts
│   │   │   │   ├── update-stock.dto.ts
│   │   │   │   ├── book-response.dto.ts
│   │   │   │   ├── book-list-response.dto.ts
│   │   │   │   └── pagination.dto.ts
│   │   │   └── mappers/
│   │   │       └── book.mapper.ts
│   │   │
│   │   ├── auth/
│   │   │   ├── use-cases/
│   │   │   │   ├── register.use-case.ts
│   │   │   │   └── login.use-case.ts
│   │   │   └── dtos/
│   │   │       ├── register.dto.ts
│   │   │       ├── login.dto.ts
│   │   │       └── auth-response.dto.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── use-cases/
│   │   │   │   └── get-dashboard-kpis.use-case.ts
│   │   │   └── dtos/
│   │   │       └── kpi-response.dto.ts
│   │   │
│   │   └── common/
│   │       └── dtos/
│   │           └── pagination.dto.ts
│   │
│   └── infrastructure/                       # ═══ CAPA 3: FRAMEWORKS / I/O ═══
│       ├── persistence/
│       │   └── in-memory/
│       │       ├── in-memory-book.repository.ts
│       │       ├── in-memory-stock-movement.repository.ts
│       │       └── in-memory-user.repository.ts
│       ├── auth/
│       │   ├── bcrypt-password-hasher.service.ts
│       │   └── jwt-token.service.ts
│       ├── http/
│       │   ├── controllers/
│       │   │   ├── books.controller.ts
│       │   │   ├── auth.controller.ts
│       │   │   └── dashboard.controller.ts
│       │   ├── guards/
│       │   │   ├── jwt-auth.guard.ts
│       │   │   └── admin.guard.ts
│       │   ├── filters/
│       │   │   └── global-exception.filter.ts       # RFC7807
│       │   └── interceptors/
│       │       └── response-transform.interceptor.ts
│       ├── config/
│       │   └── configuration.ts                     # ENV variables loader
│       └── modules/
│           ├── book.module.ts
│           ├── auth.module.ts
│           └── dashboard.module.ts
│
└── test/
    ├── unit/
    │   ├── domain/
    │   │   ├── book.entity.spec.ts
    │   │   ├── stock.value-object.spec.ts
    │   │   ├── price.value-object.spec.ts
    │   │   └── isbn.value-object.spec.ts
    │   ├── application/
    │   │   ├── create-book.use-case.spec.ts
    │   │   ├── update-stock.use-case.spec.ts
    │   │   └── discontinue-book.use-case.spec.ts
    │   └── infrastructure/
    │       └── in-memory-book.repository.spec.ts
    └── e2e/
        ├── books.e2e-spec.ts
        ├── auth.e2e-spec.ts
        └── dashboard.e2e-spec.ts
```

## Frontend (React + Vite + Feature-Folders)

```
frontend/
├── .env.example
├── .eslintrc.cjs
├── .prettierrc
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── Dockerfile
├── nginx.conf
│
├── public/
│   └── favicon.ico
│
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   │
│   ├── store/
│   │   └── index.ts                              # configureStore + API middlewares
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── RegisterPage.tsx
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useAuth.ts
│   │   │   ├── slices/
│   │   │   │   └── authSlice.ts
│   │   │   └── services/
│   │   │       └── authApi.ts                     # RTK Query
│   │   │
│   │   ├── books/
│   │   │   ├── components/
│   │   │   │   ├── BookListPage.tsx
│   │   │   │   ├── BookDetailPage.tsx
│   │   │   │   ├── BookCreatePage.tsx
│   │   │   │   ├── BookEditPage.tsx
│   │   │   │   ├── BookCard.tsx
│   │   │   │   ├── BookForm.tsx
│   │   │   │   ├── StockUpdateDialog.tsx
│   │   │   │   ├── DiscontinueDialog.tsx
│   │   │   │   ├── StockMovementsTable.tsx
│   │   │   │   ├── BookFilters.tsx
│   │   │   │   └── BookStatusBadge.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useBooks.ts
│   │   │   ├── slices/
│   │   │   │   └── booksUiSlice.ts
│   │   │   └── services/
│   │   │       └── booksApi.ts                    # RTK Query
│   │   │
│   │   └── dashboard/
│   │       ├── components/
│   │       │   ├── DashboardPage.tsx
│   │       │   ├── KPICards.tsx
│   │       │   ├── CategoryPieChart.tsx           # react-plotly.js wrapper
│   │       │   ├── FormatBarChart.tsx             # react-plotly.js wrapper
│   │       │   ├── AgeHistogramChart.tsx          # react-plotly.js wrapper
│   │       │   └── BookFiltersBar.tsx
│   │       ├── hooks/
│   │       │   └── useDashboard.ts
│   │       ├── slices/
│   │       │   └── dashboardSlice.ts
│   │       └── services/
│   │           └── dashboardApi.ts                # RTK Query
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── Layout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorAlert.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── hooks/
│   │   │   ├── useDebounce.ts
│   │   │   ├── usePagination.ts
│   │   │   └── useMediaQuery.ts
│   │   ├── utils/
│   │   │   ├── formatters.ts
│   │   │   └── validators.ts
│   │   ├── types/
│   │   │   ├── api.types.ts
│   │   │   └── domain.types.ts
│   │   └── charts/                               # Wrappers react-plotly.js
│   │       ├── ChartContainer.tsx
│   │       ├── BarChartWrapper.tsx
│   │       ├── PieChartWrapper.tsx
│   │       ├── LineChartWrapper.tsx
│   │       └── chart.config.ts
│   │
│   └── router/
│       ├── index.tsx
│       └── routes.ts
│
└── test/
    ├── components/
    │   ├── BookListPage.test.tsx
    │   ├── LoginPage.test.tsx
    │   └── DashboardPage.test.tsx
    └── hooks/
        ├── useBooks.test.ts
        └── useAuth.test.ts
```

## Raíz del Proyecto

```
sistema-gestion-catalogo/
├── backend/
│   └── ... (estructura Layer-First arriba)
├── frontend/
│   └── ... (estructura Feature-Folders arriba)
├── docs/
│   └── architecture/
│       ├── ADR-001-decisiones-arquitectonicas-globales.md
│       ├── ADR-002-estrategia-agregados-persistencia.md
│       ├── ADR-003-manejo-stock-estados.md
│       ├── ADR-004-seguridad-autenticacion.md
│       ├── 05-diseno-de-componentes.md
│       ├── 06-diagramas-de-secuencia.md
│       ├── 07-api-contract.md
│       ├── 08-estructura-de-directorios.md
│       └── 09-plan-de-implementacion.md
├── docker-compose.yml
├── .gitignore
├── .editorconfig
└── README.md
```
