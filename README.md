# NestJS Auth Microservices

A small NestJS microservices project that demonstrates:

- API Gateway pattern for routing external requests
- JWT-based authentication
- Auth service with register/login flow
- Profile service protected by gRPC validation
- Shared gRPC contract for token validation
- Redis-backed throttling at the gateway layer

## Architecture

The solution has three NestJS apps:

- `api-gateway` on port `3000`
  - exposes public endpoints for auth flows
  - validates JWT tokens before forwarding protected requests
  - proxies traffic to downstream services
- `auth-service` on port `3001`
  - handles register/login
  - issues JWT tokens
  - exposes a gRPC `ValidateToken` method for downstream auth checks
- `profile-service` on port `3002`
  - exposes profile endpoints
  - validates the JWT indirectly through the auth service over gRPC

The shared protocol lives in `libs/shared/src/proto/auth.proto`.

## Tech stack

- NestJS
- TypeScript
- PostgreSQL (via Neon or any compatible PostgreSQL database)
- Redis (for gateway throttling)
- gRPC
- JWT
- Drizzle ORM
- pnpm workspaces

## Project structure

```bash
.
├── apps/
│   ├── api-gateway/
│   ├── auth-service/
│   └── profile-service/
├── libs/
│   └── shared/
├── docker-compose.yaml
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── .gitignore
└── README.md
```

## Prerequisites

Before running the project, make sure you have:

- Node.js 20+
- pnpm
- Docker Desktop or Docker Engine
- Access to a PostgreSQL database
- Redis running locally or via Docker

## Environment setup

This project expects local `.env` files in each app folder.

Copy the example files if available or create your own:

```bash
cp apps/api-gateway/.env.example apps/api-gateway/.env
cp apps/auth-service/.env.example apps/auth-service/.env
cp apps/profile-service/.env.example apps/profile-service/.env
```

Example values:

### api-gateway/.env

```env
PORT=3000
JWT_SECRET=some_secret
REDIS_URL=redis://localhost:6379
AUTH_SERVICE_URL=http://localhost:3001
PROFILE_SERVICE_URL=http://localhost:3002
```

### auth-service/.env

```env
PORT=3001
JWT_SECRET=some_secret
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
GRPC_PORT=5001
```

### profile-service/.env

```env
PORT=3002
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
AUTH_SERVICE_GRPC_URL=localhost:5001
```

Important:

- Keep the same `JWT_SECRET` in the gateway and auth service.
- The profile-service does not validate JWTs directly; it validates through the auth service over gRPC.

## Database setup

The project uses Drizzle ORM and includes generated migration folders.

From each service you can run:

```bash
cd apps/auth-service
pnpm db:generate
pnpm db:migrate
```

```bash
cd apps/profile-service
pnpm db:generate
pnpm db:migrate
```

If your database is already configured, these commands will create the schema needed by the app.

## Docker setup

The project includes a Redis service in `docker-compose.yaml`:

```bash
pnpm docker:up
```

To stop it:

```bash
pnpm docker:down
```

## Run the project locally

From the repo root:

### Start all services together

```bash
pnpm install
pnpm dev
```

This runs the gateway, auth service, and profile service in parallel in watch mode.

### Start services individually

```bash
pnpm auth
pnpm profile
pnpm gateway
```

Or run from each service folder:

```bash
cd apps/auth-service
pnpm start:dev

cd apps/profile-service
pnpm start:dev

cd apps/api-gateway
pnpm start:dev
```

## API endpoints

### Gateway endpoints

All requests are routed through the API Gateway:

- Gateway base URL: `http://localhost:3000`

### Public auth routes

#### Register user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Pass123!"
  }'
```

#### Login user

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Pass123!"
  }'
```

#### Get current user profile from auth service

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Protected profile routes

#### Get profile

```bash
curl -X GET http://localhost:3000/api/profile \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

#### Update profile

```bash
curl -X PATCH http://localhost:3000/api/profile \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jane",
    "lastName": "Doe",
    "bio": "Software engineer"
  }'
```

## Direct service endpoints

If you want to bypass the gateway, these are the direct service URLs:

- Auth service: `http://localhost:3001/api`
- Profile service: `http://localhost:3002/api`

Examples:

```bash
curl http://localhost:3002/api/profile \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

## Testing

### Build validation

```bash
pnpm build
```

### Run a single app build

```bash
pnpm --filter api-gateway build
pnpm --filter auth-service build
pnpm --filter profile-service build
```

### Run a single app in watch mode

```bash
pnpm --filter api-gateway start:dev
pnpm --filter auth-service start:dev
pnpm --filter profile-service start:dev
```

## Notes and gotchas

- The API Gateway validates JWTs before proxying protected routes.
- The JWT secret must be identical across the gateway and the auth service.
- The profile service relies on the auth service for token validation via gRPC.
- If the auth service is down, profile validation requests will fail.
- The gateway uses Redis-backed rate limiting via `@nestjs/throttler`.

## Useful workflow for extending the project

1. Add a new route to the auth or profile service.
2. Register it in the corresponding controller.
3. Update the gateway if the route should be exposed externally.
4. If it is a protected route, ensure the JWT guard is applied and the token is valid.
5. Rebuild and test with Requestly API Client, Postman or curl.

## License

This project is for learning and demonstration purposes and is not tied to a specific commercial license unless you choose to add one.
