import 'dotenv/config';
import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/database';

const app = createApp();
const PORT = env.PORT;

async function start() {
  try {
    await prisma.$connect();
    console.log('[DB] Connected to PostgreSQL');
    app.listen(PORT, () => {
      console.log(`[SERVER] Zira API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start', err);
    process.exit(1);
  }
}

start();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('[DB] Disconnected');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  console.log('[DB] Disconnected');
  process.exit(0);
});
