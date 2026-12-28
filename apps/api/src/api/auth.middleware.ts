import { eq } from 'drizzle-orm';
import type { RequestHandler } from 'express';
import type { AuthenticatedPrincipal } from '@org/shared/auth-contracts';
import { getTokenUserId, toAuthenticatedPrincipal } from '@org/api/realworld/shared/auth';
import { getDatabase } from '@org/api/realworld/shared/database';
import { roles, users } from '@org/api/realworld/shared/schema';

export interface ProductAuthLocals {
  principal?: AuthenticatedPrincipal;
}

export const requireProductAuth: RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  Record<string, string>,
  ProductAuthLocals
> = async (req, res, next) => {
  const token = req.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  try {
    const userId = getTokenUserId(token);
    if (!userId) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    const database = await getDatabase();
    const [user] = await database
      .select({
        id: users.id,
        username: users.username,
        role: roles.name,
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.id, userId))
      .limit(1);
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    res.locals.principal = toAuthenticatedPrincipal(user);
    next();
  } catch (error) {
    next(error);
  }
};
