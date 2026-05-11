import 'dotenv/config';
import { app } from './app';
import { assertNoPendingMigrations } from './lib/migrationGuard';

const port = Number(process.env.PORT ?? 3010);

async function startServer(): Promise<void> {
  await assertNoPendingMigrations();

  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown startup error';
    console.error(`Startup failed: ${message}`);
    process.exit(1);
  });
}
