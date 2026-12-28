import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { eq } from 'drizzle-orm';
import { getTokenUserId, type AuthLocals } from './auth';
import { getDatabase } from './database';
import { profiles, roles, users } from './schema';
import { asyncHandler } from './route-helpers';

export type AuthRequestHandler = RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  AuthLocals
>;

export const requireAuth: AuthRequestHandler = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization');
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    res.status(401).json({ errors: { body: ['Authentication required.'] } });
    return;
  }

  const userId = getTokenUserId(token);
  if (!userId) {
    res.status(401).json({ errors: { body: ['Invalid or expired token.'] } });
    return;
  }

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
  if (!user) {
    res.status(401).json({ errors: { body: ['Invalid or expired token.'] } });
    return;
  }

  res.locals.authUser = user;
  res.locals.token = token;
  next();
});

export const optionalAuth: AuthRequestHandler = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization');
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    next();
    return;
  }

  const userId = getTokenUserId(token);
  if (!userId) {
    next();
    return;
  }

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
  if (user) {
    res.locals.authUser = user;
    res.locals.token = token;
  }
  next();
});

export const requireAdmin: AuthRequestHandler = (req, res, next) => {
  const user = res.locals.authUser;
  if (!user) {
    res.status(401).json({ errors: { body: ['Authentication required.'] } });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ errors: { body: ['Administrator role required.'] } });
    return;
  }
  next();
};
