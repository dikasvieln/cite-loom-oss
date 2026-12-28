import { createHash, randomBytes } from 'node:crypto';
import IORedis from 'ioredis';

export const refreshTokenLifetimeSeconds = 60 * 60 * 24 * 30;

const keyPrefix = 'realworld:refresh:';
const rotateScript = `
  local userId = redis.call('GET', KEYS[1])
  if not userId then
    return false
  end
  redis.call('DEL', KEYS[1])
  redis.call('SET', KEYS[2], userId, 'EX', ARGV[1])
  return userId
`;

let redis: IORedis | undefined;
let initialization: Promise<void> | undefined;

function getRedis(): IORedis {
  if (!redis) {
    throw new Error('Refresh session store has not been initialized.');
  }
  return redis;
}

function tokenKey(token: string): string {
  const digest = createHash('sha256').update(token).digest('hex');
  return `${keyPrefix}${digest}`;
}

function isRefreshToken(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
}

export function initializeRefreshSessionStore(): Promise<void> {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return Promise.reject(new Error('REDIS_URL must be configured for refresh sessions.'));
  }
  if (!initialization) {
    initialization = (async () => {
      redis = new IORedis(redisUrl, { maxRetriesPerRequest: null });
      try {
        await redis.ping();
      } catch (error) {
        redis.disconnect();
        redis = undefined;
        initialization = undefined;
        throw error;
      }
    })();
  }
  return initialization;
}

async function ensureInitialized(): Promise<IORedis> {
  if (!redis) {
    await initializeRefreshSessionStore();
  }
  return getRedis();
}

export async function issueRefreshToken(userId: number): Promise<string> {
  const client = await ensureInitialized();
  const refreshToken = randomBytes(32).toString('base64url');
  const result = await client.set(
    tokenKey(refreshToken),
    String(userId),
    'EX',
    refreshTokenLifetimeSeconds,
    'NX'
  );
  if (result !== 'OK') {
    throw new Error('Unable to create a refresh session.');
  }
  return refreshToken;
}

export async function rotateRefreshToken(
  refreshToken: string
): Promise<{ userId: number; refreshToken: string } | undefined> {
  if (!isRefreshToken(refreshToken)) {
    return undefined;
  }
  const client = await ensureInitialized();
  const nextRefreshToken = randomBytes(32).toString('base64url');
  const result = await client.eval(
    rotateScript,
    2,
    tokenKey(refreshToken),
    tokenKey(nextRefreshToken),
    String(refreshTokenLifetimeSeconds)
  );
  const userId = Number(result);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return undefined;
  }
  return { userId, refreshToken: nextRefreshToken };
}

export async function revokeRefreshToken(refreshToken: string): Promise<void> {
  if (!isRefreshToken(refreshToken)) {
    return;
  }
  const client = await ensureInitialized();
  await client.del(tokenKey(refreshToken));
}

export async function closeRefreshSessionStore(): Promise<void> {
  const client = redis;
  redis = undefined;
  initialization = undefined;
  if (client) {
    await client.quit();
  }
}
