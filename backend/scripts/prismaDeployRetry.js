const { spawn } = require('child_process');

const MAX_ATTEMPTS = Number(process.env.PRISMA_DEPLOY_MAX_ATTEMPTS || 10);
const RETRY_MS = Number(process.env.PRISMA_DEPLOY_RETRY_MS || 3000);

function runPrismaDeploy() {
  return new Promise((resolve, reject) => {
    const child = spawn('npx prisma migrate deploy', {
      stdio: 'inherit',
      shell: true,
    });

    child.on('error', (error) => {
      reject(error);
    });

    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`prisma migrate deploy exited with code ${code}`));
    });
  });
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function main() {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await runPrismaDeploy();
      return;
    } catch (error) {
      if (attempt === MAX_ATTEMPTS) {
        throw error;
      }

      console.log(
        `[prisma:deploy:retry] attempt ${attempt}/${MAX_ATTEMPTS} failed. Retrying in ${RETRY_MS}ms...`
      );
      await wait(RETRY_MS);
    }
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[prisma:deploy:retry] failed: ${message}`);
  process.exit(1);
});
