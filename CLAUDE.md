# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Dev Commands

```bash
# Install all dependencies (npm workspaces)
npm install

# Run all apps in dev mode (Turborepo)
turbo dev

# Build all apps
turbo build

# Lint all apps
turbo lint

# Format code
npm run format

# Run Python worker separately (not managed by Turborepo)
cd apps/worker && source .venv/bin/activate && python main.py
```

### Database (Prisma, from apps/api/)

```bash
npx prisma migrate dev --name <migration_name>   # Create + apply migration
npx prisma db push                                # Push schema without migration
npx prisma generate                               # Regenerate client
npx prisma studio                                 # Open DB browser
```

### Infrastructure

```bash
docker compose -f infra/docker/compose.yml up postgres redis -d   # Start DB + Redis
docker compose -f infra/docker/compose.yml up --build             # Start everything
```

## Architecture

Turborepo monorepo with three apps and two shared packages.

**Data flow:** Web UI → NestJS API → Redis (BullMQ) → Python Worker → status updates back to API.

### Apps

- **`apps/web`** — Next.js 14 with App Router, TypeScript, Tailwind CSS. Runs on port 3000. Pages under `src/app/`. API calls go to `NEXT_PUBLIC_API_URL`.
- **`apps/api`** — NestJS with modular architecture. Runs on port 3001. Three modules:
  - `auth` — Guard placeholder for authentication (currently passes all requests)
  - `document` — CRUD + upload URL generation + process trigger
  - `processing` — BullMQ queue management, pushes jobs to `document-processing` queue
  - Prisma ORM with PostgreSQL. Schema at `apps/api/prisma/schema.prisma`.
- **`apps/worker`** — Python FastAPI on port 8000. Polls BullMQ Redis keys directly. Runs a simulated pipeline: classify → OCR → extract → normalize → validate. Job logic in `jobs/process_document.py`.

### Packages

- **`packages/shared-types`** — TypeScript types shared between web and api (Document, ProcessingJob, API request/response types, worker payloads).
- **`packages/config`** — Environment variable loading with Zod validation. Shared DB, Redis, and service URLs.

### Key Integration Points

- BullMQ queue name: `document-processing` (defined in `apps/api/src/processing/processing.module.ts`)
- Worker reads from Redis key: `bull:document-processing:wait`
- Prisma schema defines `Document` and `ProcessingJob` models with `DocumentStatus` enum
- Web app references `@repo/shared-types` for type-safe API responses

### Ports

| Service    | Port |
|------------|------|
| Web        | 3000 |
| API        | 3001 |
| Worker     | 8000 |
| PostgreSQL | 5432 |
| Redis      | 6379 |
