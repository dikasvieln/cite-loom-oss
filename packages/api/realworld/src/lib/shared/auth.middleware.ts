import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { getTokenUserId, type AuthLocals } from './auth';
import { query } from './database';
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

  const [user] = await query<NonNullable<AuthLocals['authUser']>>(
    `SELECT account.id, account.username, account.email, profile.bio, profile.image,
            role_definition.name AS role
     FROM "user" AS account
     JOIN "role" AS role_definition ON role_definition.id = account.role_id
     LEFT JOIN "profile" AS profile ON profile.user_id = account.id
     WHERE account.id = $1`,
    [userId]
  );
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

  const [user] = await query<NonNullable<AuthLocals['authUser']>>(
    `SELECT account.id, account.username, account.email, profile.bio, profile.image,
            role_definition.name AS role
     FROM "user" AS account
     JOIN "role" AS role_definition ON role_definition.id = account.role_id
     LEFT JOIN "profile" AS profile ON profile.user_id = account.id
     WHERE account.id = $1`,
    [userId]
  );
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
