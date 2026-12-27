import { Router } from 'express';
import type { AuthRequestHandler } from '../shared/auth.middleware';
import { requireAdmin, requireAuth } from '../shared/auth.middleware';
import {
  assertJwtSecret,
  createToken,
  hashPassword,
  isUniqueViolation,
  type PublicUser,
  verifyPassword,
} from '../shared/auth';
import { query, withTransaction } from '../shared/database';
import { notImplemented } from '../shared/not-implemented';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

interface UserWithPassword extends PublicUser {
  password_hash: string;
}

type UserListItem = Pick<PublicUser, 'id' | 'username' | 'bio' | 'image'> &
  Record<string, unknown>;
type UserCount = { count: string } & Record<string, unknown>;

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function hasField(record: Record<string, unknown>, field: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, field);
}

function sendBodyError(res: Parameters<AuthRequestHandler>[1], status: number, message: string) {
  res.status(status).json({ errors: { body: [message] } });
}

function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validUsername(value: string): boolean {
  return value.length >= 1 && value.length <= 50;
}

function validPassword(value: string): boolean {
  return value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
}

function parseInteger(
  value: unknown,
  defaultValue: number,
  minimum: number,
  maximum: number
): number | undefined {
  if (value === undefined) {
    return defaultValue;
  }
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= minimum && parsed <= maximum
    ? parsed
    : undefined;
}

function publicUser(user: PublicUser, token: string) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    image: user.image,
    role: user.role,
    token,
  };
}

/*
* get list of users
*/

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const limit = parseInteger(req.query.limit, 20, 1, 100);
    const offset = parseInteger(req.query.offset, 0, 0, 1_000_000);
    if (limit === undefined || offset === undefined) {
      sendBodyError(res, 422, 'Limit must be 1-100 and offset must be 0-1000000.');
      return;
    }

    const [users, countRows] = await Promise.all([
      query<UserListItem>(
        `SELECT account.id, account.username, profile.bio, profile.image
         FROM "user" AS account
         LEFT JOIN "profile" AS profile ON profile.user_id = account.id
         ORDER BY account.id LIMIT $1 OFFSET $2`,
        [limit, offset]
      ),
      query<UserCount>('SELECT COUNT(*)::text AS count FROM "user"'),
    ]);
    const count = countRows[0]?.count;
    if (count === undefined) {
      throw new Error('User count query returned no result.');
    }

    res.json({ users, usersCount: Number(count) });
  })
);

router.post(
  '/users',
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.user);
    const username = typeof input?.username === 'string' ? input.username.trim() : '';
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input?.password === 'string' ? input.password : '';

    if (!input || !validUsername(username) || !isEmail(email) || !validPassword(password)) {
      sendBodyError(
        res,
        422,
        'Provide a username (1-50 characters), a valid email, and a password (8-72 bytes).'
      );
      return;
    }

    assertJwtSecret();
    const passwordHash = await hashPassword(password);
    try {
      const [user] = await query<PublicUser>(
        `WITH created_user AS (
           INSERT INTO "user" (username, email, password_hash, role_id)
           SELECT $1, $2, $3, id FROM "role" WHERE name = 'user'
           RETURNING id, username, email, role_id
         ),
         created_profile AS (
           INSERT INTO "profile" (user_id)
           SELECT id FROM created_user
           RETURNING user_id, bio, image
         )
         SELECT created_user.id, created_user.username, created_user.email,
                created_profile.bio, created_profile.image,
                role_definition.name AS role
         FROM created_user
         JOIN created_profile ON created_profile.user_id = created_user.id
         JOIN "role" AS role_definition
           ON role_definition.id = created_user.role_id`,
        [username, email, passwordHash]
      );
      res.status(201).json({ user: publicUser(user, createToken(user.id)) });
    } catch (error) {
      if (isUniqueViolation(error)) {
        sendBodyError(res, 422, 'Email or username is already registered.');
        return;
      }
      throw error;
    }
  })
);

router.post(
  '/users/login',
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.user);
    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input?.password === 'string' ? input.password : '';

    if (!isEmail(email) || password.length === 0) {
      sendBodyError(res, 422, 'Email or password is invalid.');
      return;
    }

    assertJwtSecret();
    const [user] = await query<UserWithPassword>(
      `SELECT account.id, account.username, account.email, profile.bio, profile.image,
              role_definition.name AS role, account.password_hash
       FROM "user" AS account
       JOIN "role" AS role_definition ON role_definition.id = account.role_id
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id
       WHERE account.email = $1`,
      [email]
    );
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      sendBodyError(res, 422, 'Email or password is invalid.');
      return;
    }

    res.json({ user: publicUser(user, createToken(user.id)) });
  })
);

router.get('/user', requireAuth, (_req, res) => {
  const user = res.locals.authUser;
  if (!user || !res.locals.token) {
    sendBodyError(res, 401, 'Authentication required.');
    return;
  }
  res.json({ user: publicUser(user, res.locals.token) });
});

router.put(
  '/user',
  requireAuth,
  asyncHandler(async (req, res) => {
    const currentUser = res.locals.authUser;
    const input = asRecord(asRecord(req.body)?.user);
    if (!currentUser || !input) {
      sendBodyError(res, 422, 'Provide a user object with fields to update.');
      return;
    }

    const accountAssignments: string[] = [];
    const accountValues: unknown[] = [];
    const addAccountUpdate = (column: string, value: string) => {
      accountValues.push(value);
      accountAssignments.push(`${column} = $${accountValues.length}`);
    };
    let updateBio = false;
    let bio: string | null = null;
    let updateImage = false;
    let image: string | null = null;

    if (hasField(input, 'email')) {
      if (typeof input.email !== 'string' || !isEmail(input.email.trim())) {
        sendBodyError(res, 422, 'Email must be valid.');
        return;
      }
      addAccountUpdate('email', input.email.trim().toLowerCase());
    }
    if (hasField(input, 'username')) {
      if (typeof input.username !== 'string' || !validUsername(input.username.trim())) {
        sendBodyError(res, 422, 'Username must be between 1 and 50 characters.');
        return;
      }
      addAccountUpdate('username', input.username.trim());
    }
    if (hasField(input, 'password')) {
      if (typeof input.password !== 'string' || !validPassword(input.password)) {
        sendBodyError(res, 422, 'Password must be 8-72 bytes.');
        return;
      }
      accountValues.push(await hashPassword(input.password));
      accountAssignments.push(`password_hash = $${accountValues.length}`);
    }
    for (const field of ['bio', 'image'] as const) {
      if (hasField(input, field)) {
        const value = input[field];
        if (value !== null && typeof value !== 'string') {
          sendBodyError(res, 422, `${field} must be a string or null.`);
          return;
        }
        if (field === 'bio') {
          updateBio = true;
          bio = value;
        } else {
          updateImage = true;
          image = value;
        }
      }
    }
    if (accountAssignments.length === 0 && !updateBio && !updateImage) {
      sendBodyError(res, 422, 'Provide at least one supported field to update.');
      return;
    }

    assertJwtSecret();
    try {
      const user = await withTransaction(async (client) => {
        if (accountAssignments.length > 0) {
          accountValues.push(currentUser.id);
          const result = await client.query(
            `UPDATE "user" SET ${accountAssignments.join(', ')}
             WHERE id = $${accountValues.length}`,
            accountValues
          );
          if (result.rowCount === 0) {
            return undefined;
          }
        }

        if (updateBio || updateImage) {
          await client.query(
            `INSERT INTO "profile" AS current_profile (user_id, bio, image)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id) DO UPDATE SET
               bio = CASE WHEN $4 THEN EXCLUDED.bio ELSE current_profile.bio END,
               image = CASE WHEN $5 THEN EXCLUDED.image ELSE current_profile.image END`,
            [currentUser.id, bio, image, updateBio, updateImage]
          );
        }

        const result = await client.query<PublicUser>(
          `SELECT account.id, account.username, account.email, profile.bio, profile.image,
                  role_definition.name AS role
           FROM "user" AS account
           JOIN "role" AS role_definition ON role_definition.id = account.role_id
           LEFT JOIN "profile" AS profile ON profile.user_id = account.id
           WHERE account.id = $1`,
          [currentUser.id]
        );
        return result.rows[0];
      });
      if (!user) {
        sendBodyError(res, 404, 'User not found.');
        return;
      }
      res.json({ user: publicUser(user, createToken(user.id)) });
    } catch (error) {
      if (isUniqueViolation(error)) {
        sendBodyError(res, 422, 'Email or username is already registered.');
        return;
      }
      throw error;
    }
  })
);

router.put(
  '/admin/users/:id/role',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const currentUser = res.locals.authUser;
    const targetId = Number(req.params.id);
    const input = asRecord(asRecord(req.body)?.user);
    const role = input?.role;

    if (
      !currentUser ||
      !Number.isSafeInteger(targetId) ||
      targetId < 1 ||
      (role !== 'user' && role !== 'admin')
    ) {
      sendBodyError(res, 422, 'Provide a valid user id and role (user or admin).');
      return;
    }
    if (targetId === currentUser.id) {
      sendBodyError(res, 403, 'Administrators cannot change their own role.');
      return;
    }

    const user = await withTransaction(async (client) => {
      const update = await client.query(
        `UPDATE "user"
         SET role_id = (SELECT id FROM "role" WHERE name = $1)
         WHERE id = $2
         RETURNING id`,
        [role, targetId]
      );
      if (update.rowCount === 0) {
        return undefined;
      }

      const result = await client.query<PublicUser>(
        `SELECT account.id, account.username, account.email, profile.bio, profile.image,
                role_definition.name AS role
         FROM "user" AS account
         JOIN "role" AS role_definition ON role_definition.id = account.role_id
         LEFT JOIN "profile" AS profile ON profile.user_id = account.id
         WHERE account.id = $1`,
        [targetId]
      );
      return result.rows[0];
    });
    if (!user) {
      sendBodyError(res, 404, 'User not found.');
      return;
    }
    res.json({ user });
  })
);

router.use('/users', notImplemented);
router.use('/user', notImplemented);
router.use(realWorldErrorHandler);

export default router;
