import bcrypt from 'bcryptjs';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import type { AuthenticatedPrincipal } from '@org/shared/auth-contracts';

const passwordRounds = 12;

export type UserRole = 'user' | 'admin';

export type PublicUser = {
  id: number;
  username: string;
  email: string;
  bio: string | null;
  image: string | null;
  role: UserRole;
} & Record<string, unknown>;

export function toAuthenticatedPrincipal(
  user: Pick<PublicUser, 'id' | 'username' | 'role'>
): AuthenticatedPrincipal {
  return {
    id: String(user.id),
    username: user.username,
    roles: [user.role],
  };
}

export interface AuthLocals {
  authUser?: PublicUser;
  token?: string;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET must contain at least 32 bytes.');
  }
  return secret;
}

export function assertJwtSecret(): void {
  getJwtSecret();
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, passwordRounds);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function createToken(userId: number): string {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}

export function getTokenUserId(token: string): number | undefined {
  const secret = getJwtSecret();
  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return undefined;
    }
    throw error;
  }
  if (typeof payload === 'string') {
    return undefined;
  }

  const id = Number(payload.sub);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '23505'
  );
}
