import dotenv from 'dotenv';
import app from './app';
import { initializeDatabase } from '@org/api/realworld/shared/database';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3333;

async function startServer(): Promise<void> {
  await initializeDatabase();
  app.listen(port, host, () => {
    console.log(`[ ready ] http://${host}:${port}`);
  });
}

void startServer().catch((error: unknown) => {
  console.error('Failed to initialize the API database:', error);
  process.exitCode = 1;
});
