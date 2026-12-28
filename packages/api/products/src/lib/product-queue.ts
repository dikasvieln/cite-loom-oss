import { Queue } from 'bullmq';
import IORedis from 'ioredis';

export interface ProductFavoriteEvent {
  productId: string;
  userId: string;
  favorited: boolean;
}

const queueName = 'product-api-events';
let connection: IORedis | undefined;
let queue: Queue | undefined;
let initializing: Promise<void> | undefined;

export function initializeProductApiIntegration(): Promise<void> {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return Promise.resolve();
  }
  if (!initializing) {
    initializing = (async () => {
      connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
      queue = new Queue(queueName, { connection });
      try {
        await queue.waitUntilReady();
      } catch (error) {
        await queue.close();
        connection.disconnect();
        queue = undefined;
        connection = undefined;
        initializing = undefined;
        throw error;
      }
    })();
  }
  return initializing;
}

export async function enqueueProductFavorite(event: ProductFavoriteEvent): Promise<void> {
  if (!process.env.REDIS_URL) {
    return;
  }
  await initializeProductApiIntegration();
  if (!queue) {
    throw new Error('The product API event queue is not initialized.');
  }
  await queue.add('product-favorite-changed', event, {
    removeOnComplete: true,
    removeOnFail: 100,
  });
}

export async function closeProductApiIntegration(): Promise<void> {
  if (queue) {
    await queue.close();
    queue = undefined;
  }
  if (connection) {
    await connection.quit();
    connection = undefined;
  }
  initializing = undefined;
}
