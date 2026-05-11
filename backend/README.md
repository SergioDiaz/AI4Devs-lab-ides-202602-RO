# Backend Prisma Migration Guide

This backend uses Prisma with PostgreSQL.

## Problem solved

If you see this error:

```txt
PrismaClientKnownRequestError (P2021)
The table `public.Candidate` does not exist in the current database.
```

it means pending migrations were not applied to the current database.

The backend now validates this at startup and aborts boot if there are pending migrations.

## Current migration in this project

- `prisma/migrations/20260420190000_add_candidates`

This migration creates:

- `User` table
- `Candidate` table

## Prerequisites

- PostgreSQL running and reachable
- Correct `DATABASE_URL` in `backend/.env`
- Dependencies installed in `backend`

Example from this project:

```env
DATABASE_URL="postgresql://ltidbuser:D1ymf8wyQEGthFR1E9xhCq@localhost:5433/ltidb"
```

## Apply migrations (recommended for this repo)

From `backend`:

```bash
npm run prisma:deploy
```

Automatic behavior:

- `npm run dev` runs migrations automatically before backend starts (`predev`)
- `npm start` runs migrations automatically before backend starts (`prestart`)
- Retry/wait is included for fresh Docker boots (`prisma:deploy:retry`)

## Check migration status

From `backend`:

```bash
npx prisma migrate status
```

Expected output should include:

```txt
Database schema is up to date!
```

## Development workflow

When schema changes and you need a new migration:

```bash
npm run prisma:migrate
```

Then regenerate Prisma client:

```bash
npm run prisma:generate
```

## If DB is empty or corrupted in local dev

Only for local development (this will recreate data):

```bash
npx prisma migrate reset
```

Then:

```bash
npm run prisma:generate
```

## Quick recovery for `Candidate` missing

1. Go to `backend`
2. Run `npm run prisma:deploy`
3. Confirm with `npx prisma migrate status`
4. Restart backend server (`npm run dev`)

## Startup validation behavior

When you run `npm run dev` or `npm start`, backend checks:

1. Local folders in `prisma/migrations`
2. Applied migrations in DB (`_prisma_migrations`)

If there are pending ones, startup fails with a message like:

```txt
Startup failed: Pending Prisma migrations detected: ...
Run "npm run prisma:deploy" before starting the backend.
```

For a full reset flow:

```bash
docker compose down -v
docker compose up -d
cd backend
npm run dev
```
