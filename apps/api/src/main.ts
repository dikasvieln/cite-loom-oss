import dotenv from 'dotenv';
import app from './app';
import { initializeDatabase } from '@org/api/realworld/shared/database';
import {
  closeProductApiIntegration,
  initializeProductApiIntegration,
} from '@org/api/products';
import {
  closeRefreshSessionStore,
  initializeRefreshSessionStore,
} from '@org/api/realworld/shared/refresh-sessions';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;

async function startServer(): Promise<void> {
  await initializeDatabase();
  await initializeRefreshSessionStore();
  await initializeProductApiIntegration();
  const server = app.listen(port, host, () => {
    console.log(`[ ready ] http://${host}:${port}`);
  });
  const shutdown = () => {
    server.close(() => {
      void Promise.all([
        closeProductApiIntegration(),
        closeRefreshSessionStore(),
      ]).catch((error: unknown) => {
        console.error('Failed to close API integrations:', error);
      });
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

void startServer().catch((error: unknown) => {
  console.error('Failed to initialize the API integrations:', error);
  process.exitCode = 1;
});
