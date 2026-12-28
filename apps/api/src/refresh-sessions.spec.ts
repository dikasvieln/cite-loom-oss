import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { redisClient, redisConstructor } = vi.hoisted(() => ({
  redisClient: {
    ping: vi.fn(),
    set: vi.fn(),
    eval: vi.fn(),
    del: vi.fn(),
    quit: vi.fn(),
    disconnect: vi.fn(),
  },
  redisConstructor: vi.fn(),
}));

vi.mock('ioredis', () => ({ default: redisConstructor }));

import {
  closeRefreshSessionStore,
  initializeRefreshSessionStore,
  issueRefreshToken,
  refreshTokenLifetimeSeconds,
  revokeRefreshToken,
  rotateRefreshToken,
} from '@org/api/realworld/shared/refresh-sessions';

describe('Redis refresh sessions', () => {
  const originalRedisUrl = process.env.REDIS_URL;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.REDIS_URL = 'redis://127.0.0.1:6379';
    redisConstructor.mockImplementation(function mockRedis() {
      return redisClient as never;
    });
    redisClient.ping.mockResolvedValue('PONG');
    redisClient.set.mockResolvedValue('OK');
    redisClient.eval.mockResolvedValue('42');
    redisClient.del.mockResolvedValue(1);
    redisClient.quit.mockResolvedValue('OK');
  });

  afterEach(async () => {
    await closeRefreshSessionStore();
    if (originalRedisUrl === undefined) {
      delete process.env.REDIS_URL;
    } else {
      process.env.REDIS_URL = originalRedisUrl;
    }
  });

  it('stores only a digest of a random refresh token with an expiry', async () => {
    const token = await issueRefreshToken(42);

    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(redisConstructor).toHaveBeenCalledWith(
      'redis://127.0.0.1:6379',
      { maxRetriesPerRequest: null }
    );
    expect(redisClient.set).toHaveBeenCalledWith(
      expect.stringMatching(/^realworld:refresh:[0-9a-f]{64}$/),
      '42',
      'EX',
      refreshTokenLifetimeSeconds,
      'NX'
    );
    expect(redisClient.set.mock.calls[0]?.[0]).not.toContain(token);
  });

  it('atomically consumes an old token and returns its rotated session', async () => {
    const oldToken = 'A'.repeat(43);
    const rotated = await rotateRefreshToken(oldToken);

    expect(rotated).toMatchObject({ userId: 42 });
    expect(rotated?.refreshToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(rotated?.refreshToken).not.toBe(oldToken);
    const [script, keyCount, oldKey, nextKey, ttl] = redisClient.eval.mock.calls[0] ?? [];
    expect(String(script)).toContain("redis.call('DEL', KEYS[1])");
    expect(keyCount).toBe(2);
    expect(oldKey).not.toBe(nextKey);
    expect(ttl).toBe(String(refreshTokenLifetimeSeconds));
  });

  it('rejects malformed, revoked, and expired tokens', async () => {
    expect(await rotateRefreshToken('malformed')).toBeUndefined();
    expect(redisClient.eval).not.toHaveBeenCalled();

    redisClient.eval.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
    expect(await rotateRefreshToken('R'.repeat(43))).toBeUndefined();
    expect(await rotateRefreshToken('E'.repeat(43))).toBeUndefined();
    expect(redisClient.eval).toHaveBeenCalledTimes(2);
  });

  it('revokes a refresh token by its hashed key', async () => {
    const token = 'V'.repeat(43);

    await revokeRefreshToken(token);

    expect(redisClient.del).toHaveBeenCalledWith(
      expect.stringMatching(/^realworld:refresh:[0-9a-f]{64}$/)
    );
    expect(redisClient.del.mock.calls[0]?.[0]).not.toContain(token);
  });

  it('requires Redis configuration before creating a session store', async () => {
    delete process.env.REDIS_URL;

    await expect(initializeRefreshSessionStore()).rejects.toThrow(
      'REDIS_URL must be configured for refresh sessions.'
    );
    expect(redisConstructor).not.toHaveBeenCalled();
  });
});
