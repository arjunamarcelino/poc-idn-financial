# Financial AI PDF Extractor

A scalable system for uploading financial report PDFs, extracting structured data via OCR and AI, and generating Excel output.

## Architecture

```
┌──────────┐     ┌──────────┐     ┌─────────┐     ┌────────┐
│  Web UI  │────▶│  NestJS  │────▶│  Redis   │────▶│ Python │
│ (Next.js)│     │   API    │     │ (BullMQ) │     │ Worker │
└──────────┘     └────┬─────┘     └──────────┘     └────────┘
                      │
                 ┌────▼─────┐
                 │ Postgres │
                 │ (Prisma) │
                 └──────────┘
```

- **Web** (`apps/web`): Next.js 14, App Router, Tailwind CSS. Upload page + document list.
- **API** (`apps/api`): NestJS with Prisma ORM. Handles document CRUD and pushes jobs to BullMQ.
- **Worker** (`apps/worker`): Python FastAPI. Polls Redis for BullMQ jobs and runs the processing pipeline (classify → OCR → extract → normalize → validate).
- **Shared packages**: `@repo/shared-types` (TypeScript types), `@repo/config` (env loading with Zod validation).

## Prerequisites

- Node.js >= 20
- Python >= 3.11
- Docker & Docker Compose

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Start infrastructure (Postgres + Redis)

```bash
docker compose -f infra/docker/compose.yml up postgres redis -d
```

### 3. Set up environment

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
cp apps/worker/.env.example apps/worker/.env
```

### 4. Initialize database

```bash
cd apps/api
npx prisma migrate dev --name init
cd ../..
```

### 5. Set up Python worker

```bash
cd apps/worker
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd ../..
```

### 6. Run all services

```bash
# Terminal 1 - Web + API (via Turborepo)
turbo dev

# Terminal 2 - Python worker
cd apps/worker && source .venv/bin/activate && python main.py
```

Or run everything with Docker:

```bash
docker compose -f infra/docker/compose.yml up --build
```

## Project Structure

```
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # NestJS backend
│   └── worker/       # Python processing worker
├── packages/
│   ├── shared-types/ # TypeScript type definitions
│   └── config/       # Environment config with Zod
├── infra/
│   └── docker/       # Dockerfiles + compose.yml
├── turbo.json        # Turborepo pipeline config
└── package.json      # Workspace root
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/documents/upload-url` | Create document + get upload URL |
| POST | `/documents/:id/process` | Queue document for processing |
| GET | `/documents/:id/status` | Get document + job status |
| GET | `/documents` | List all documents |
