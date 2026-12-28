export interface AuthUser {
  id: number;
  username: string;
  email: string;
  bio: string | null;
  image: string | null;
  role: 'user' | 'admin';
  token: string;
}

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'AuthApiError';
  }
}

const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3333/api'
).replace(/\/+$/, '');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAuthUser(value: unknown): value is AuthUser {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.username === 'string' &&
    typeof value.email === 'string' &&
    (typeof value.bio === 'string' || value.bio === null) &&
    (typeof value.image === 'string' || value.image === null) &&
    (value.role === 'user' || value.role === 'admin') &&
    typeof value.token === 'string'
  );
}

function apiErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload) || !isRecord(payload.errors)) {
    return undefined;
  }

  const messages = Object.values(payload.errors).flatMap((value) =>
    Array.isArray(value)
      ? value.filter((message): message is string => typeof message === 'string')
      : typeof value === 'string'
        ? [value]
        : []
  );
  return messages.length > 0 ? messages.join(' ') : undefined;
}

async function requestUser(
  path: string,
  options: RequestInit
): Promise<AuthUser> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, options);
  } catch (error) {
    const reason = error instanceof Error ? ` ${error.message}` : '';
    throw new Error(`Could not connect to the authentication API.${reason}`);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthApiError('The authentication API returned invalid JSON.', response.status);
  }

  if (!response.ok) {
    throw new AuthApiError(
      apiErrorMessage(payload) ?? `Authentication request failed (${response.status}).`,
      response.status
    );
  }

  const envelope = isRecord(payload) ? payload.user : undefined;
  if (!isAuthUser(envelope)) {
    throw new AuthApiError('The authentication API returned an unexpected user response.', response.status);
  }
  return envelope;
}

export function register(
  username: string,
  email: string,
  password: string
): Promise<AuthUser> {
  return requestUser('/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user: { username: username.trim(), email: email.trim(), password },
    }),
  });
}

export function login(email: string, password: string): Promise<AuthUser> {
  return requestUser('/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: { email: email.trim(), password } }),
  });
}

export function getCurrentUser(token: string): Promise<AuthUser> {
  return requestUser('/user', {
    headers: { Authorization: `Bearer ${token}` },
  });
}
