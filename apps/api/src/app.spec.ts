import type { Server } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createToken,
  hashPassword,
  toAuthenticatedPrincipal,
} from '@org/api/realworld/shared/auth';
import app from './app';

const databaseMock = vi.hoisted(() => ({
  select: vi.fn(),
  selectDistinct: vi.fn(),
  insert: vi.fn(),
  delete: vi.fn(),
  transaction: vi.fn(),
  selectResults: [] as unknown[][],
  transactionSelectResults: [] as unknown[][],
  transactionInsertResults: [] as unknown[][],
}));
const refreshSessionMock = vi.hoisted(() => ({
  issueRefreshToken: vi.fn(),
  rotateRefreshToken: vi.fn(),
  revokeRefreshToken: vi.fn(),
}));
vi.mock('@org/api/realworld/shared/database', () => ({
  getDatabase: vi.fn(async () => databaseMock),
  initializeDatabase: vi.fn(),
  withTransaction: vi.fn((operation) => databaseMock.transaction(operation)),
}));
vi.mock('../../../packages/api/realworld/src/lib/shared/refresh-sessions', () => ({
  issueRefreshToken: refreshSessionMock.issueRefreshToken,
  rotateRefreshToken: refreshSessionMock.rotateRefreshToken,
  revokeRefreshToken: refreshSessionMock.revokeRefreshToken,
}));

function queryBuilder(result: unknown[]) {
  const builder = {
    from: () => builder,
    innerJoin: () => builder,
    leftJoin: () => builder,
    where: () => builder,
    limit: () => builder,
    orderBy: () => builder,
    offset: () => builder,
    for: () => builder,
    then: (resolve: (value: unknown[]) => unknown, reject?: (reason: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return builder;
}

function insertBuilder(result: unknown[], valuesSpy = vi.fn()) {
  const builder = {
    values: vi.fn((values: unknown) => {
      valuesSpy(values);
      return builder;
    }),
    onConflictDoNothing: vi.fn(() => builder),
    returning: vi.fn(() => Promise.resolve(result)),
    then: (resolve: (value: unknown[]) => unknown, reject?: (reason: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return builder;
}

let server: Server;
let baseUrl: string;
let authenticatedUserId = 3;
let authenticatedRole: 'user' | 'admin' = 'user';
let refreshTokenSequence = 0;
let refreshSessions: Map<string, { userId: number; expiresAt: number }>;
const originalJwtSecret = process.env.JWT_SECRET;

beforeAll(async () => {
  process.env.JWT_SECRET = 'realworld-test-secret-with-at-least-32-bytes';
  server = app.listen(0);
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Expected the API test server to bind to a TCP port.');
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
});

beforeEach(() => {
  authenticatedUserId = 3;
  authenticatedRole = 'user';
  refreshTokenSequence = 0;
  refreshSessions = new Map();
  refreshSessionMock.issueRefreshToken.mockReset().mockImplementation(async (userId: number) => {
    const token = `refresh-session-${++refreshTokenSequence}`;
    refreshSessions.set(token, { userId, expiresAt: Date.now() + 60_000 });
    return token;
  });
  refreshSessionMock.rotateRefreshToken.mockReset().mockImplementation(async (token: string) => {
    const session = refreshSessions.get(token);
    if (!session || session.expiresAt <= Date.now()) {
      return undefined;
    }
    refreshSessions.delete(token);
    const nextToken = `refresh-session-${++refreshTokenSequence}`;
    refreshSessions.set(nextToken, {
      userId: session.userId,
      expiresAt: Date.now() + 60_000,
    });
    return { userId: session.userId, refreshToken: nextToken };
  });
  refreshSessionMock.revokeRefreshToken.mockReset().mockImplementation(async (token: string) => {
    refreshSessions.delete(token);
  });
  databaseMock.selectResults.length = 0;
  databaseMock.transactionSelectResults.length = 0;
  databaseMock.transactionInsertResults.length = 0;
  databaseMock.select.mockImplementation(() =>
    queryBuilder(
      databaseMock.selectResults.shift() ?? [
        {
          id: authenticatedUserId,
          username: `member-${authenticatedUserId}`,
          role: authenticatedRole,
        },
      ]
    )
  );
  databaseMock.selectDistinct.mockImplementation(() =>
    queryBuilder(databaseMock.selectResults.shift() ?? [])
  );
  databaseMock.transaction.mockImplementation(async (operation) => {
    const transaction = {
      select: vi.fn(() =>
        queryBuilder(databaseMock.transactionSelectResults.shift() ?? [])
      ),
      insert: vi.fn(() =>
        insertBuilder(databaseMock.transactionInsertResults.shift() ?? [])
      ),
      update: vi.fn(() => {
        const builder = {
          set: vi.fn(() => builder),
          where: vi.fn(() => builder),
          returning: vi.fn(() =>
            Promise.resolve([{ id: authenticatedUserId }])
          ),
        };
        return builder;
      }),
    };
    return operation(transaction);
  });
  databaseMock.insert.mockReset();
  databaseMock.insert.mockImplementation(() => {
    return insertBuilder([]);
  });
  databaseMock.delete.mockReset();
  databaseMock.delete.mockImplementation(() => ({
    where: vi.fn(() => Promise.resolve([])),
  }));
});

describe('product API authorization', () => {
  it('normalizes a RealWorld identity to the shared principal contract', () => {
    expect(
      toAuthenticatedPrincipal({ id: 3, username: 'member', role: 'admin' })
    ).toEqual({ id: '3', username: 'member', roles: ['admin'] });
  });

  it('keeps public product reads available', async () => {
    const response = await fetch(`${baseUrl}/api/products-metadata/categories`);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });

  describe('RealWorld ORM-backed routes', () => {
    it('returns paginated users without account details', async () => {
      databaseMock.selectResults.push(
        [{ id: 2, username: 'lin', bio: 'Hello', image: null }],
        [{ count: 2 }]
      );
      const response = await fetch(`${baseUrl}/api/users?limit=1&offset=1`);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual({
        users: [{ id: 2, username: 'lin', bio: 'Hello', image: null }],
        usersCount: 2,
      });
      expect(body.users[0]).not.toHaveProperty('email');
    });

    it('maps public profile fields and omits the viewer identity when unauthenticated', async () => {
      databaseMock.selectResults.push([
        { id: 1, username: 'ada', bio: null, image: null },
      ]);
      const response = await fetch(`${baseUrl}/api/profiles/ada`);

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        profile: { username: 'ada', bio: null, image: null, following: false },
      });
    });

    it('returns distinct article tags from the ORM result', async () => {
      databaseMock.selectResults.push([{ name: 'angular' }, { name: 'typescript' }]);
      const response = await fetch(`${baseUrl}/api/tags`);

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        tags: ['angular', 'typescript'],
      });
    });

    it('returns an empty article list and its count', async () => {
      databaseMock.selectResults.push([], [{ count: 0 }]);
      const response = await fetch(`${baseUrl}/api/articles`);

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({
        articles: [],
        articlesCount: 0,
      });
    });

    it('creates users transactionally and issues a RealWorld token', async () => {
      databaseMock.transactionSelectResults.push(
        [{ id: 1 }],
        [{
          id: 9,
          username: 'new-user',
          email: 'new@example.com',
          bio: null,
          image: null,
          role: 'user',
        }]
      );
      databaseMock.transactionInsertResults.push([{ id: 9 }], []);
      const response = await fetch(`${baseUrl}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: { username: 'new-user', email: 'new@example.com', password: 'password123' },
        }),
      });
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.user).toMatchObject({
        id: 9,
        username: 'new-user',
        role: 'user',
      });
      expect(typeof body.user.token).toBe('string');
      expect(body.user.refreshToken).toBe('refresh-session-1');
    }, 15_000);

    it('issues a Redis-backed refresh token on login', async () => {
      databaseMock.selectResults.push([{
        id: 11,
        username: 'ada',
        email: 'ada@example.com',
        bio: null,
        image: null,
        role: 'user',
        passwordHash: await hashPassword('password123'),
      }]);
      const response = await fetch(`${baseUrl}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: { email: 'ada@example.com', password: 'password123' },
        }),
      });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.user).toMatchObject({
        id: 11,
        token: expect.any(String),
        refreshToken: 'refresh-session-1',
      });
    }, 15_000);

    it('rotates a refresh session and returns a new access token pair', async () => {
      const refreshToken = await refreshSessionMock.issueRefreshToken(9);
      databaseMock.selectResults.push([{
        id: 9,
        username: 'ada',
        email: 'ada@example.com',
        bio: null,
        image: null,
        role: 'user',
      }]);
      const response = await fetch(`${baseUrl}/api/users/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: { refreshToken } }),
      });
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.user).toMatchObject({
        id: 9,
        username: 'ada',
        role: 'user',
        refreshToken: 'refresh-session-2',
      });
      expect(body.user.token).not.toBe('');
      expect(refreshSessions.has(refreshToken)).toBe(false);
    });

    it('rejects invalid users-list pagination', async () => {
      const response = await fetch(`${baseUrl}/api/users?limit=101`);

      expect(response.status).toBe(422);
      await expect(response.json()).resolves.toEqual({
        errors: { body: ['Limit must be 1-100 and offset must be 0-1000000.'] },
      });
    });

    it('allows administrators to update a different user role', async () => {
      authenticatedRole = 'admin';
      databaseMock.transactionSelectResults.push(
        [{ id: 2 }],
        [{
          id: 4,
          username: 'other-user',
          email: 'other@example.com',
          bio: null,
          image: null,
          role: 'admin',
        }]
      );
      const response = await fetch(`${baseUrl}/api/admin/users/4/role`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${createToken(authenticatedUserId)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user: { role: 'admin' } }),
      });

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toMatchObject({
        user: { id: 4, role: 'admin' },
      });
    });

    it('rejects role updates from standard users', async () => {
      const response = await fetch(`${baseUrl}/api/admin/users/4/role`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${createToken(authenticatedUserId)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user: { role: 'admin' } }),
      });

      expect(response.status).toBe(403);
    });
  });

  it('rejects missing and invalid bearer tokens for favorite changes', async () => {
    const missing = await fetch(`${baseUrl}/api/products/prod-1/favorite`, {
      method: 'POST',
    });
    const invalid = await fetch(`${baseUrl}/api/products/prod-1/favorite`, {
      method: 'POST',
      headers: { Authorization: 'Bearer not-a-realworld-token' },
    });

    expect(missing.status).toBe(401);
    expect(invalid.status).toBe(401);
    expect(databaseMock.insert).not.toHaveBeenCalled();
  });

  it('accepts a RealWorld-issued token and persists the favorite for its principal', async () => {
    const response = await fetch(`${baseUrl}/api/products/prod-1/favorite`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${createToken(authenticatedUserId)}` },
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      success: true,
      data: { productId: 'prod-1', favorited: true },
    });
    expect(databaseMock.insert).toHaveBeenCalledOnce();
    const insertBuilder = databaseMock.insert.mock.results[0]?.value;
    expect(insertBuilder.values).toHaveBeenCalledWith({
      productId: 'prod-1',
      userId: authenticatedUserId,
    });
  });

  it('scopes favorite removal to the authenticated RealWorld user', async () => {
    authenticatedUserId = 8;
    const response = await fetch(`${baseUrl}/api/products/prod-1/favorite`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${createToken(authenticatedUserId)}` },
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      success: true,
      data: { productId: 'prod-1', favorited: false },
    });
    expect(databaseMock.delete).toHaveBeenCalledOnce();
  });

  it('lists only persisted favorites for the authenticated RealWorld user', async () => {
    authenticatedUserId = 12;
    databaseMock.selectResults.push(
      [{ id: authenticatedUserId, username: 'member-12', role: 'user' }],
      [{ productId: 'prod-1' }]
    );
    const response = await fetch(`${baseUrl}/api/products/favorites`, {
      headers: { Authorization: `Bearer ${createToken(authenticatedUserId)}` },
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      success: true,
      data: ['prod-1'],
    });
  });

  it('does not persist favorites for unknown products', async () => {
    const response = await fetch(`${baseUrl}/api/products/not-a-product/favorite`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${createToken(authenticatedUserId)}` },
    });

    expect(response.status).toBe(404);
    expect(databaseMock.insert).not.toHaveBeenCalled();
  });

  it('rejects invalid RealWorld bearer tokens for the current-user endpoint', async () => {
    const response = await fetch(`${baseUrl}/api/user`, {
      headers: { Authorization: 'Bearer invalid-token' },
    });

    expect(response.status).toBe(401);
  });

  it('rejects refresh tokens that are unknown to the session store', async () => {
    const response = await fetch(`${baseUrl}/api/users/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: { refreshToken: 'invalid-refresh-token' } }),
    });

    expect(response.status).toBe(401);
  });

  it('revokes a refresh session on logout and rejects its subsequent reuse', async () => {
    const refreshToken = 'refresh-session-to-revoke';
    refreshSessions.set(refreshToken, { userId: 3, expiresAt: Date.now() + 60_000 });
    const logout = await fetch(`${baseUrl}/api/users/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: { refreshToken } }),
    });
    const refresh = await fetch(`${baseUrl}/api/users/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: { refreshToken } }),
    });

    expect(logout.status).toBe(204);
    expect(refresh.status).toBe(401);
  });

  it('rejects refresh sessions past their Redis expiry', async () => {
    const refreshToken = 'expired-refresh-session';
    refreshSessions.set(refreshToken, { userId: 3, expiresAt: Date.now() - 1 });
    const response = await fetch(`${baseUrl}/api/users/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: { refreshToken } }),
    });

    expect(response.status).toBe(401);
  });
});
