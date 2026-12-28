import { count, eq } from 'drizzle-orm';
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
import {
  issueRefreshToken,
  revokeRefreshToken,
  rotateRefreshToken,
} from '../shared/refresh-sessions';
import { getDatabase, withTransaction } from '../shared/database';
import { profiles, roles, users } from '../shared/schema';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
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

function publicUser(user: PublicUser, token: string, refreshToken?: string) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    image: user.image,
    role: user.role,
    token,
    ...(refreshToken ? { refreshToken } : {}),
  };
}

async function findPublicUser(userId: number): Promise<PublicUser | undefined> {
  const database = await getDatabase();
  const [user] = await database
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      bio: profiles.bio,
      image: profiles.image,
      role: roles.name,
    })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);
  return user;
}

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const limit = parseInteger(req.query.limit, 20, 1, 100);
    const offset = parseInteger(req.query.offset, 0, 0, 1_000_000);
    if (limit === undefined || offset === undefined) {
      sendBodyError(res, 422, 'Limit must be 1-100 and offset must be 0-1000000.');
      return;
    }

    const database = await getDatabase();
    const [listedUsers, [countRow]] = await Promise.all([
      database
        .select({
          id: users.id,
          username: users.username,
          bio: profiles.bio,
          image: profiles.image,
        })
        .from(users)
        .leftJoin(profiles, eq(profiles.userId, users.id))
        .orderBy(users.id)
        .limit(limit)
        .offset(offset),
      database.select({ count: count() }).from(users),
    ]);
    res.json({ users: listedUsers, usersCount: countRow?.count ?? 0 });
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
      const user = await withTransaction(async (transaction) => {
        const [userRole] = await transaction
          .select({ id: roles.id })
          .from(roles)
          .where(eq(roles.name, 'user'))
          .limit(1);
        if (!userRole) {
          throw new Error('The default user role is missing.');
        }
        const [created] = await transaction
          .insert(users)
          .values({ username, email, passwordHash, roleId: userRole.id })
          .returning({ id: users.id });
        await transaction.insert(profiles).values({ userId: created.id });
        const [result] = await transaction
          .select({
            id: users.id,
            username: users.username,
            email: users.email,
            bio: profiles.bio,
            image: profiles.image,
            role: roles.name,
          })
          .from(users)
          .innerJoin(roles, eq(users.roleId, roles.id))
          .leftJoin(profiles, eq(profiles.userId, users.id))
          .where(eq(users.id, created.id))
          .limit(1);
        return result;
      });
      const refreshToken = await issueRefreshToken(user.id);
      res.status(201).json({
        user: publicUser(user, createToken(user.id), refreshToken),
      });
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
    const database = await getDatabase();
    const [user] = await database
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        bio: profiles.bio,
        image: profiles.image,
        role: roles.name,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .where(eq(users.email, email))
      .limit(1);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      sendBodyError(res, 422, 'Email or password is invalid.');
      return;
    }

    const refreshToken = await issueRefreshToken(user.id);
    res.json({ user: publicUser(user, createToken(user.id), refreshToken) });
  })
);

router.post(
  '/users/refresh',
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.user);
    const refreshToken =
      typeof input?.refreshToken === 'string' ? input.refreshToken : undefined;
    if (!refreshToken) {
      sendBodyError(res, 422, 'A refresh token is required.');
      return;
    }

    assertJwtSecret();
    const rotated = await rotateRefreshToken(refreshToken);
    if (!rotated) {
      sendBodyError(res, 401, 'Refresh token is invalid, revoked, or expired.');
      return;
    }
    const user = await findPublicUser(rotated.userId);
    if (!user) {
      await revokeRefreshToken(rotated.refreshToken);
      sendBodyError(res, 401, 'Refresh token is invalid, revoked, or expired.');
      return;
    }
    res.json({
      user: publicUser(user, createToken(user.id), rotated.refreshToken),
    });
  })
);

router.post(
  '/users/logout',
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.user);
    const refreshToken =
      typeof input?.refreshToken === 'string' ? input.refreshToken : undefined;
    if (!refreshToken) {
      sendBodyError(res, 422, 'A refresh token is required.');
      return;
    }
    await revokeRefreshToken(refreshToken);
    res.sendStatus(204);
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

    const accountUpdate: Partial<typeof users.$inferInsert> = {};
    let updateBio = false;
    let bio: string | null = null;
    let updateImage = false;
    let image: string | null = null;

    if (hasField(input, 'email')) {
      if (typeof input.email !== 'string' || !isEmail(input.email.trim())) {
        sendBodyError(res, 422, 'Email must be valid.');
        return;
      }
      accountUpdate.email = input.email.trim().toLowerCase();
    }
    if (hasField(input, 'username')) {
      if (typeof input.username !== 'string' || !validUsername(input.username.trim())) {
        sendBodyError(res, 422, 'Username must be between 1 and 50 characters.');
        return;
      }
      accountUpdate.username = input.username.trim();
    }
    if (hasField(input, 'password')) {
      if (typeof input.password !== 'string' || !validPassword(input.password)) {
        sendBodyError(res, 422, 'Password must be 8-72 bytes.');
        return;
      }
      accountUpdate.passwordHash = await hashPassword(input.password);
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
          bio = value as string | null;
        } else {
          updateImage = true;
          image = value as string | null;
        }
      }
    }
    if (Object.keys(accountUpdate).length === 0 && !updateBio && !updateImage) {
      sendBodyError(res, 422, 'Provide at least one supported field to update.');
      return;
    }

    assertJwtSecret();
    try {
      const user = await withTransaction(async (transaction) => {
        if (Object.keys(accountUpdate).length > 0) {
          const [updated] = await transaction
            .update(users)
            .set(accountUpdate)
            .where(eq(users.id, currentUser.id))
            .returning({ id: users.id });
          if (!updated) {
            return undefined;
          }
        }

        if (updateBio || updateImage) {
          const [currentProfile] = await transaction
            .select({ bio: profiles.bio, image: profiles.image })
            .from(profiles)
            .where(eq(profiles.userId, currentUser.id))
            .limit(1);
          await transaction
            .insert(profiles)
            .values({
              userId: currentUser.id,
              bio: updateBio ? bio : currentProfile?.bio ?? null,
              image: updateImage ? image : currentProfile?.image ?? null,
            })
            .onConflictDoUpdate({
              target: profiles.userId,
              set: {
                bio: updateBio ? bio : currentProfile?.bio ?? null,
                image: updateImage ? image : currentProfile?.image ?? null,
              },
            });
        }

        const [updatedUser] = await transaction
          .select({
            id: users.id,
            username: users.username,
            email: users.email,
            bio: profiles.bio,
            image: profiles.image,
            role: roles.name,
          })
          .from(users)
          .innerJoin(roles, eq(users.roleId, roles.id))
          .leftJoin(profiles, eq(profiles.userId, users.id))
          .where(eq(users.id, currentUser.id))
          .limit(1);
        return updatedUser;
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

    const user = await withTransaction(async (transaction) => {
      const [roleRow] = await transaction
        .select({ id: roles.id })
        .from(roles)
        .where(eq(roles.name, role))
        .limit(1);
      if (!roleRow) {
        return undefined;
      }
      const [updated] = await transaction
        .update(users)
        .set({ roleId: roleRow.id })
        .where(eq(users.id, targetId))
        .returning({ id: users.id });
      if (!updated) {
        return undefined;
      }

      const [result] = await transaction
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          bio: profiles.bio,
          image: profiles.image,
          role: roles.name,
        })
        .from(users)
        .innerJoin(roles, eq(users.roleId, roles.id))
        .leftJoin(profiles, eq(profiles.userId, users.id))
        .where(eq(users.id, targetId))
        .limit(1);
      return result;
    });
    if (!user) {
      sendBodyError(res, 404, 'User not found.');
      return;
    }
    res.json({ user });
  })
);

router.use(realWorldErrorHandler);

export default router;
