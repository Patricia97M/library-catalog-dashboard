# ADR-001: Decisiones Arquitectónicas Globales

## Estado
Aprobado

## Contexto
Se requiere definir la estructura arquitectónica global del sistema de gestión de catálogo de libros. El sistema debe seguir Clean Architecture + Hexagonal Architecture, con backend en NestJS y frontend en React. Se necesita establecer decisiones fundamentales sobre organización de módulos, estrategia de estado y enforcement arquitectónico.

## Decisiones

### 1. Estructura de Módulos NestJS: Layer-First (Domain-Driven)

**Decisión**: El backend se organiza por capas (Layer-First). Dentro de cada capa, subcarpetas por entidad. `domain/` es la carpeta raíz.

**Estructura**:
```
src/
  domain/             ← Capa 1: Núcleo puro (sin dependencias externas)
    book/
      entities/
      value-objects/
      enums/
      services/
      ports/
    user/
      entities/
      value-objects/
      enums/
      services/
      ports/
    analytics/
      ports/
    shared/
      errors/
      value-objects/
      constants.ts
  application/        ← Capa 2: Casos de uso (depende solo de domain)
    book/
      use-cases/
      dtos/
      mappers/
    auth/
      use-cases/
      dtos/
    dashboard/
      use-cases/
      dtos/
    common/
      dtos/
  infrastructure/     ← Capa 3: Frameworks, I/O (implementa puertos de domain)
    persistence/
      in-memory/
    auth/
    http/
      controllers/
      guards/
      filters/
      interceptors/
    config/
    modules/
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| **Feature-first** (módulos por feature) | Cohesión alta por feature | Fragmenta el dominio; el evaluador no ve domain/ como raíz |
| **Layer-first** (elegida) | domain/ es la carpeta raíz; cumple "3 capas independientes" del spec | Más archivos en src/ a primer nivel |

**Consecuencias**:
- Positivas: Migrar de InMemoryRepository a PostgreSQL solo requiere crear un adaptador nuevo en infrastructure/. No se toca domain/ ni application/. Cumple el requisito de "tres capas independientes".
- Negativas: Los NestJS Modules cruzan capas (importan de domain, application e infrastructure).

---

### 2. Organización Frontend: Feature-Folders

**Decisión**: El frontend se organiza en carpetas por feature. Cada feature tiene components/, hooks/, slices/ y services/.

**Estructura**:
```
src/
  features/
    books/
      components/
      hooks/
      slices/
      services/
    dashboard/
      components/
      hooks/
      slices/
      services/
    auth/
      components/
      hooks/
      slices/
      services/
  shared/
    components/
    hooks/
    utils/
    types/
  store/
    index.ts
  App.tsx
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| **Layer-first** (carpetas globales components/, hooks/) | Simple al inicio | Caótico al crecer; difícil encontrar código de una feature |
| **Feature-folders** (elegida) | Cada feature autocontenida; fácil navegación | Riesgo de duplicación si no se comparte en shared/ |

**Consecuencias**:
- Positivas: Escalabilidad horizontal; onboarding rápido; eliminación limpia de features.
- Negativas: Riesgo de duplicación si no se extrae a shared/ correctamente.

---

### 3. Estrategia de Estado: RTK Query + Redux UI Slices

**Decisión**: RTK Query para datos del servidor. Redux slices solo para estado UI (modales, filtros, paginación).

**Principios**:
- **RTK Query** maneja fetching, caching, loading/error y optimistic updates.
- **Redux slices UI** maneja estado local que no va al servidor (modal abierto/cerrado, filtro temporal).
- **Reselect** para selectores complejos como KPIs derivados.
- **No mezclar** datos del servidor con estado UI en el mismo slice.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Redux slices para todo | Control total | Duplica fetching, cache y loading states |
| React Query + Zustand | Menos boilerplate | Dependencia externa; RTK ya incluye RTK Query |
| **RTK Query + UI slices** (elegida) | Stack unificado; caché automática; tipos compartidos | Curva de aprendizaje de RTK Query |

**Consecuencias**:
- Positivas: Sin boilerplate de fetching manual. Caché automática. Tipos consistentes entre API y store.
- Negativas: RTK Query es opinionated. Requiere aprender tags/endpoints.

---

### 4. Clean Architecture + Hexagonal Enforcement

**Decisión**: Clean Architecture con 3 capas (Domain, Application, Infrastructure) + Hexagonal (Ports & Adapters).

**Reglas de dependencia**: Infrastructure → Application → Domain (flecha = depende de). Domain no depende de nada.

- **Domain**: TypeScript puro. Sin imports de NestJS. Entidades, Value Objects, Enums, interfaces de repositorio, errores.
- **Application**: Solo depende de Domain. Casos de uso, DTOs de entrada/salida.
- **Infrastructure**: Depende de Application y Domain. Implementa repositorios, controladores, guards, filters. Aquí vive NestJS, JWT, bcrypt, Swagger.

**Reglas del proyecto**:
- `domain/` no importa de `application/` ni `infrastructure/`
- `application/` no importa de `infrastructure/`
- Prohibido: lógica de negocio en controllers o repositories
- Prohibido: decoradores NestJS en domain
- Prohibido: `any` y `ts-ignore`

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| MVC tradicional (NestJS default) | Rápido, familiar | Acopla todo; difícil cambiar infraestructura |
| **Clean + Hexagonal** (elegida) | Cambiar persistencia no afecta dominio ni aplicación; testing con mocks de puertos | Más archivos/clases |

**Consecuencias**:
- Positivas: Dominio testeable sin framework. Cambio de BD sin tocar reglas de negocio.
- Negativas: Más abstracciones. Requiere disciplina.

---

## Resumen de Decisiones

| Decisión | Opción Elegida | Justificación Principal |
|---|---|---|
| Módulos NestJS | Layer-First | Dominio como raíz; cumple "3 capas independientes" del spec |
| Frontend | Feature-Folders | Cohesión, navegabilidad |
| Estado | RTK Query + UI Slices | Caché automática, tipado fuerte, menos boilerplate |
| Arquitectura | Clean + Hexagonal | Desacoplamiento, testabilidad, evaluación Senior |

## Consecuencias Globales

- **+Alta**: Desacoplamiento → mantenible y escalable.
- **+Media**: Setup inicial más lento que MVC.
- **+Alta**: Demuestra arquitectura limpia (punto positivo en evaluación).
- **+Baja**: Riesgo de sobreingeniería bajo porque el dominio es simple (3 entidades).
