# Sistema de gestion de catalogo

Sistema de gestion de catalogo y analitica para una biblioteca, desarrollado con NestJS, React, TypeScript, Redux Toolkit y Docker, siguiendo Clean Architecture + Hexagonal Architecture.

---

## Resumen

La aplicacion resuelve dos necesidades en una sola plataforma:

- control operativo del catalogo de libros
- analitica centralizada para decisiones de adquisicion y stock

---

## Arquitectura

### Backend

El backend esta organizado en tres capas:

- `domain`: entidades, value objects, enums, servicios y puertos
- `application`: casos de uso, DTOs y mappers
- `infrastructure`: controladores, guards, filtros, seeders y repositorios en memoria

### Frontend

El frontend sigue un enfoque feature-first:

- `features/auth`
- `features/books`
- `features/dashboard`
- `shared/components`
- `shared/charts`
- `utils`

La libreria de graficos esta encapsulada en wrappers propios para evitar acoplamiento directo con la libreria externa.

---

## Decisiones de Diseño

### 1. `format` y `stockType` son conceptos distintos

- `format` representa la presentacion editorial: `HARDCOVER`, `PAPERBACK` o `EBOOK`.
- `stockType` representa la logica de inventario: `PHYSICAL` o `DIGITAL`.
- No se implementa conversion fisico -> digital como flujo normal de edicion.
- En libros fisicos, el formato solo puede alternar entre tapa dura y tapa blanda.
- En libros digitales, el formato queda fijo en `EBOOK`.

Motivo: el enunciado separa catalogo y stock. Mezclar ambos en una misma edicion vuelve ambiguas las validaciones de precio, stock y dashboard.

### 2. El stock es materializado

- El stock no se deriva de movimientos.
- `StockMovement` es historial de auditoria, no event sourcing.
- Los libros fisicos actualizan stock con un delta.
- Los libros digitales mantienen stock forzado internamente.

Motivo: el MVP prioriza simplicidad, lectura rapida y consistencia de reglas.

### 3. El estado se calcula en el dominio

- `AVAILABLE`, `LOW_STOCK`, `OUT_OF_STOCK` y `DISCONTINUED` se calculan o asignan desde la entidad.
- El cliente no puede enviar el estado.
- `DISCONTINUED` es terminal y bloquea mutaciones.

Motivo: evita inconsistencias entre UI, API y persistencia.

### 4. El dashboard es reactivo

- Los filtros por autor, categoria y rango de precios viven en el estado del frontend.
- Esos filtros actualizan al mismo tiempo la tabla y los graficos.
- Se aplica debounce para evitar llamadas innecesarias.

Motivo: cumple el enunciado de analitica reactiva y mejora la experiencia de uso.

### 5. Los errores se estandarizan

- La API responde con formato tipo Problem Details.
- El frontend traduce codigos de dominio y mensajes de validacion a textos legibles.
- Un `400` de Nest no se muestra crudo en la UI.

Motivo: mejora la claridad de errores durante la demo y en uso real.

### 6. Swagger y README cubren la documentacion

- Swagger documenta DTOs, ejemplos y errores relevantes.
- Este README resume arquitectura, reglas y decisiones.

---

## Requisitos Tecnicos

### Backend

- Clean Architecture con capas Domain / Application / Infrastructure
- Patrón Repositorio con implementacion en memoria
- Reglas de negocio inmutables en la capa de dominio
- Validacion con `class-validator` + `class-transformer`
- Global Exception Filter con formato RFC 7807
- Swagger/OpenAPI en `/api/docs`
- Autenticacion JWT con bcrypt
- Guards de autorizacion (`JwtAuthGuard` + `AdminGuard`)

### Frontend

- Feature-first organizacion de carpetas
- RTK Query para estado asincrono
- Selectores memorizados con `createSelector`
- Lazy loading con `React.lazy` y `Suspense`
- Rutas protegidas
- Dashboard analitico con 4 visualizaciones

---

## Instrucciones de Ejecucion

### Requisitos

- Docker
- Docker Compose

### Levantar el entorno

```bash
docker compose up --build
```

### URLs

| Servicio        | URL                          |
| --------------- | ---------------------------- |
| Frontend (UI)   | http://localhost:80          |
| API REST        | http://localhost:80/api      |
| Swagger UI      | http://localhost:80/api/docs |
| Backend directo | http://localhost:3000        |

---

## Reglas de Negocio

1. El estado del libro se calcula dinamicamente segun stock y tipo de stock.
2. Si el formato es digital, el stock se fuerza internamente, el estado es siempre disponible y el precio tiene maximo 25.00.
3. Ningun libro puede registrarse con precio menor o igual a 0.
4. Un libro descontinuado no puede mutar stock, metadatos ni eliminarse fisicamente.
5. El ISBN debe ser valido y pasar checksum ISBN-13.

---

## API

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Books

- `GET /api/books`
- `GET /api/books/:id`
- `POST /api/books`
- `PATCH /api/books/:id`
- `DELETE /api/books/:id`
- `PATCH /api/books/:id/stock`
- `PATCH /api/books/:id/discontinue`

### Dashboard

- `GET /api/dashboard/kpis`

---

## Dashboard KPIs

- Valor financiero total: suma de `(precio * stock)` de libros fisicos
- Indice de alerta: cantidad de titulos en `LOW_STOCK` + `OUT_OF_STOCK`
- Distribucion por categoria: grafico de dona
- Relacion formato vs stock real: barras agrupadas para tapa dura vs tapa blanda
- Distribucion de antiguedad: linea temporal / histograma por ano de publicacion

---

## Seed de Demo

Al iniciar el backend, se cargan datos de ejemplo en memoria.

- Usuario administrador: `admin@example.com`
- Password: `Str0ng!Pass#2026`

El seed se vuelve a cargar si reinicias los contenedores, porque la persistencia es temporal.
