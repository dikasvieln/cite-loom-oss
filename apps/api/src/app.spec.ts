import type { Server } from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToken } from '@org/api/realworld/shared/auth';
import app from './app';

const queryMock = vi.hoisted(() => vi.fn());
const transactionMock = vi.hoisted(() => vi.fn());
vi.mock('@org/api/realworld/shared/database', () => ({
  query: queryMock,
  withTransaction: transactionMock,
}));

let server: Server;
let baseUrl: string;
let authenticatedRole: 'user' | 'admin' = 'user';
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
  queryMock.mockReset();
  transactionMock.mockReset();
  authenticatedRole = 'user';
  transactionMock.mockImplementation(async (operation) => {
    let updatedRole: unknown = 'user';
    const client = {
      query: async (text: string, values: unknown[] = []) => {
        if (/UPDATE "user"\s+SET role_id/.test(text)) {
          updatedRole = values[0];
          return { rowCount: 1, rows: [{ id: values[1] }] };
        }
        if (text.includes('SELECT account.id')) {
          return {
            rowCount: 1,
            rows: [{
              id: values[0],
              username: 'member',
              email: 'member@example.com',
              bio: null,
              image: null,
              role: updatedRole,
            }],
          };
        }
        return { rowCount: 1, rows: [] };
      },
    };
    return operation(client);
  });
  queryMock.mockImplementation((text: string, values: unknown[] = []) => {
    if (text.includes('SELECT COUNT(*)::text AS count') && text.includes('FROM "article"')) {
      return Promise.resolve([{ count: '0' }]);
    }
    if (text.includes('SELECT COUNT(*)::text AS count')) {
      return Promise.resolve([{ count: '2' }]);
    }
    if (text.includes('ORDER BY account.id')) {
      const profiles = [
        { id: 1, username: 'ada', bio: null, image: null },
        { id: 2, username: 'lin', bio: 'Hello', image: null },
      ];
      const [limit, offset] = values.map(Number);
      return Promise.resolve(profiles.slice(offset, offset + limit));
    }
    if (text.includes('WHERE account.username = $1')) {
      return Promise.resolve([{ username: 'ada', bio: null, image: null }]);
    }
    if (text.includes('WHERE account.id = $1')) {
      return Promise.resolve([
        {
          id: 3,
          username: 'admin',
          email: 'admin@example.com',
          bio: null,
          image: null,
          role: authenticatedRole,
        },
      ]);
    }
    if (text.includes('INSERT INTO "user"')) {
      return Promise.resolve([
        {
          id: 3,
          username: 'new-user',
          email: 'new@example.com',
          bio: null,
          image: null,
          role: 'user',
        },
      ]);
    }
    return Promise.resolve([]);
  });
});

describe('API routes', () => {
  it('returns paginated public profiles without account details', async () => {
    const response = await fetch(`${baseUrl}/api/users?limit=1&offset=1`);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      users: [{ id: 2, username: 'lin', bio: 'Hello', image: null }],
      usersCount: 2,
    });
    expect(body.users[0]).not.toHaveProperty('email');
    expect(body.users[0]).not.toHaveProperty('role');
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('ORDER BY account.id LIMIT $1 OFFSET $2'),
      [1, 1]
    );
  });

  it('reads public profile fields from the profile table', async () => {
    const response = await fetch(`${baseUrl}/api/profiles/ada`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      profile: { username: 'ada', bio: null, image: null, following: false },
    });
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('LEFT JOIN "profile"'),
      ['ada', 0]
    );
  });

  it('returns the available RealWorld tags', async () => {
    const response = await fetch(`${baseUrl}/api/tags`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ tags: [] });
    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('JOIN "article_tag" AS article_tag')
    );
  });

  it('returns an empty article list with its count', async () => {
    const response = await fetch(`${baseUrl}/api/articles`);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ articles: [], articlesCount: 0 });
  });

  it('rejects invalid users-list pagination', async () => {
    const response = await fetch(`${baseUrl}/api/users?limit=101`);

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toEqual({
      errors: { body: ['Limit must be 1-100 and offset must be 0-1000000.'] },
    });
  });

  it('rejects invalid registration data before requiring a database', async () => {
    const response = await fetch(`${baseUrl}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: { username: 'new-user', email: 'invalid', password: 'short' } }),
    });

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toEqual({
      errors: {
        body: [
          'Provide a username (1-50 characters), a valid email, and a password (8-72 bytes).',
        ],
      },
    });
  });

  it('allows unauthenticated public registration', async () => {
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
      username: 'new-user',
      email: 'new@example.com',
      role: 'user',
    });
    expect(typeof body.user.token).toBe('string');
  });

  it('allows admins to update another account role', async () => {
    authenticatedRole = 'admin';
    const response = await fetch(`${baseUrl}/api/admin/users/4/role`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${createToken(3)}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: { role: 'admin' } }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.user).toMatchObject({ id: 4, role: 'admin' });
  });

  it('rejects role updates from registered users', async () => {
    const response = await fetch(`${baseUrl}/api/admin/users/4/role`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${createToken(3)}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user: { role: 'admin' } }),
    });

    expect(response.status).toBe(403);
  });

  it('requires a bearer token for the current-user endpoint', async () => {
    const response = await fetch(`${baseUrl}/api/user`);

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      errors: { body: ['Authentication required.'] },
    });
  });

  it('keeps the existing products API mounted', async () => {
    const response = await fetch(`${baseUrl}/api/products-metadata/categories`);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });
});
