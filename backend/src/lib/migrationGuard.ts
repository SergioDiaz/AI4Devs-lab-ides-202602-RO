import { Prisma } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';
import prisma from './prisma';

type AppliedMigrationRow = {
  migration_name: string;
};

const MIGRATIONS_RELATIVE_PATH = path.join('prisma', 'migrations');

async function resolveMigrationsPath(): Promise<string> {
  const candidatePaths = [
    path.resolve(process.cwd(), MIGRATIONS_RELATIVE_PATH),
    path.resolve(__dirname, '..', '..', 'prisma', 'migrations'),
  ];

  for (const migrationsPath of candidatePaths) {
    try {
      await fs.access(migrationsPath);
      return migrationsPath;
    } catch {
      // Keep trying fallback paths.
    }
  }

  throw new Error(
    `Prisma migrations directory not found. Expected at "${candidatePaths[0]}" or "${candidatePaths[1]}".`
  );
}

async function getLocalMigrationDirectories(): Promise<string[]> {
  const migrationsPath = await resolveMigrationsPath();
  const entries = await fs.readdir(migrationsPath, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function isMissingMigrationsTableError(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return false;
  }

  if (error.code !== 'P2010') {
    return false;
  }

  const meta = (error.meta ?? {}) as { code?: string; message?: string };
  if (meta.code === '42P01') {
    return true;
  }

  const databaseMessage = String(meta.message ?? error.message).toLowerCase();
  return databaseMessage.includes('_prisma_migrations') && databaseMessage.includes('does not exist');
}

async function getAppliedMigrations(): Promise<string[]> {
  try {
    const rows = await prisma.$queryRaw<AppliedMigrationRow[]>`
      SELECT migration_name
      FROM "_prisma_migrations"
      WHERE finished_at IS NOT NULL
        AND rolled_back_at IS NULL
    `;

    return rows.map((row) => row.migration_name);
  } catch (error) {
    if (isMissingMigrationsTableError(error)) {
      return [];
    }

    throw error;
  }
}

export async function assertNoPendingMigrations(): Promise<void> {
  const localMigrations = await getLocalMigrationDirectories();
  if (localMigrations.length === 0) {
    return;
  }

  const appliedMigrations = await getAppliedMigrations();
  const appliedSet = new Set(appliedMigrations);
  const pendingMigrations = localMigrations.filter((migration) => !appliedSet.has(migration));

  if (pendingMigrations.length === 0) {
    return;
  }

  throw new Error(
    `Pending Prisma migrations detected: ${pendingMigrations.join(
      ', '
    )}. Run "npm run prisma:deploy" before starting the backend.`
  );
}
