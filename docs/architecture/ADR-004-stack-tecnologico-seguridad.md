# ADR-004: Stack Tecnológico y Seguridad

## Estado
Aprobado

## Contexto
Stack predefinido: NestJS, React, Redux Toolkit, Docker, JWT. Se definen decisiones específicas de implementación y seguridad.

## Decisiones

### 1. Autenticación: JWT + bcrypt

**Decisión**: JWT + bcrypt.

**Implementación**:
- **bcrypt**: salt rounds = 12.
- **JWT**: HS256, expiración 24h. Payload: `{ sub, role, iat, exp }`. Sin datos sensibles.
- **Header**: `Authorization: Bearer <token>`.
- **Refresh tokens**: No implementados (sistema interno/administrativo).

**Flujo de autenticación**:
```
Register:
  POST /auth/register
  → bcrypt(password) → almacena user en repositorio
  
Login:
  POST /auth/login
  → busca user por email → bcrypt.compare(password, hash)
   → genera JWT → responde { token, user }
  
Request protegido:
  → Guard extrae token del header
  → JwtService.verify()
  → Inyecta user en request
  → Solo ADMIN puede acceder (BR14)
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| **JWT + bcrypt** (elegida) | Stateless, sin sesiones | Token robado = acceso hasta expiración |
| Session-based | Revocable inmediatamente | Stateful, requiere Redis |
| OAuth2 | No gestionar passwords | Complejidad, no aplica a catálogo interno |

**Consecuencias**:
- Positivas: Stateless, escalable.
- Negativas: Token expuesto = acceso 24h. Mitigación: HTTPS, token en memoria (no localStorage).

---

### 2. Manejo de Errores: RFC7807 (Problem Details)

**Decisión**: Todos los errores HTTP siguen RFC7807 (Problem Details).

**Formato**:
```json
{
  "type": "https://api.libros.example.com/errors/book-not-found",
  "title": "Book Not Found",
  "status": 404,
  "detail": "Book with ID '...' was not found",
  "instance": "/api/books/...",
  "timestamp": "2026-06-22T10:30:00Z"
}
```

**Implementación**:
- Global Exception Filter captura todo.
- Domain errors se mapean a HTTP status:
  - `BookNotFoundError` → 404
  - `InvalidStockError` → 400
  - `BookDiscontinuedError` → 409
  - `UnauthorizedError` → 401
  - `ForbiddenError` → 403
  - `ValidationError` → 400
- Errores de ValidationPipe se transforman a RFC7807.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Errores planos ({ message, statusCode }) | Simple | No estandarizado |
| **RFC7807** (elegida) | Estándar IETF, machine-readable | Más verboso |
| GraphQL Errors | Estándar en GraphQL | No aplica (REST) |

**Consecuencias**:
- Positivas: Errores estándar, procesables por cualquier cliente.
- Negativas: Más verboso que errores planos.

---

### 3. Documentación API: Swagger (OpenAPI)

**Decisión**: Swagger/OpenAPI con `@nestjs/swagger`.

**Implementación**:
- Decoradores en DTOs y controladores.
- `SwaggerModule.setup('api/docs', app, document)`.
- Documentación protegida en producción.
- Tags: `Auth`, `Books`, `Dashboard`.

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| **Swagger** (elegida) | Integración nativa con NestJS, UI interactiva | Acopla docs al código |
| API Platform | Estandarización | Dependencia externa |
| Documentación manual (Markdown) | Independiente | Se desactualiza, sin UI interactiva |

**Consecuencias**:
- Positivas: Docs siempre sincronizadas. UI interactiva.
- Negativas: Decoradores en DTOs.

---

### 4. ValidationPipe Global

**Decisión**: `ValidationPipe` global con whitelist, forbidNonWhitelisted y transform.

**Configuración**:
```typescript
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  transformOptions: { enableImplicitConversion: false },
}));
```

**Beneficios**: Validación centralizada, previene mass-assignment, errores consistentes.

**Consecuencias**:
- Positivas: Seguridad, tipado fuerte, errores consistentes.
- Negativas: Overhead mínimo de performance.

---

### 5. Docker Multi-Stage

**Decisión**: Multi-stage build para backend y frontend.

**Estructura**:
```
Backend:
  Stage 1 (node:20-alpine): npm ci, npm run build
  Stage 2 (node:20-alpine): dist/ + node_modules (production)

Frontend:
  Stage 1 (node:20-alpine): npm ci, npm run build
  Stage 2 (nginx:alpine): archivos estáticos en /usr/share/nginx/html
```

**Docker Compose**:
```yaml
services:
  backend:
    build: ./backend
    ports: ["3000:3000"]
    environment:
      - JWT_SECRET
      - LOW_STOCK_THRESHOLD=5
    networks: [app-network]

  frontend:
    build: ./frontend
    ports: ["80:80"]
    depends_on: [backend]
    networks: [app-network]

networks:
  app-network:
    driver: bridge
```

**Alternativas consideradas**:
| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Single-stage build | Simple | Imágenes grandes, incluye build tools en prod |
| **Multi-stage** (elegida) | Imágenes pequeñas, más seguras | Dockerfile más complejo |
| Node en host | Sin contenedores extra | No portable, viola "docker compose up --build" |

**Consecuencias**:
- Positivas: Imágenes optimizadas, seguras, portables.
- Negativas: Build más lento (compensado con caché de capas).

---

### 6. Variables de Entorno Críticas

| Variable | Default | Descripción |
|---|---|---|
| `NODE_ENV` | `development` | Modo de ejecución |
| `PORT` | `3000` | Puerto del backend |
| `JWT_SECRET` | (requerido) | Secreto para firmar JWT |
| `JWT_EXPIRES_IN` | `24h` | Expiración del token |
| `LOW_STOCK_THRESHOLD` | `5` | Threshold para LOW_STOCK (BR16) |
| `CORS_ORIGIN` | `http://localhost:80` | Origen permitido para CORS |

---

## Resumen de Decisiones

| Decisión | Opción Elegida | Justificación |
|---|---|---|
| Autenticación | JWT (HS256, 24h) + bcrypt (salt 12) | Stateless, seguro, estándar |
| Errores | RFC7807 (Problem Details) | Estándar IETF, machine-readable |
| Documentación | Swagger/OpenAPI | Integración NestJS, UI interactiva |
| Validación | ValidationPipe global (whitelist + forbid) | Seguridad, tipado |
| Contenerización | Multi-stage Docker | Imágenes ligeras, seguras, portables |
