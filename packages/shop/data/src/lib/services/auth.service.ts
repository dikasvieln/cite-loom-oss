import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import {
  HttpClient,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { makeEnvironmentProviders } from '@angular/core';
import { Observable, finalize, map, of, tap, throwError } from 'rxjs';
import type {
  AuthRole,
  AuthSession,
} from '@org/shared/auth-contracts';

export interface RealWorldUserResponse {
  id: number;
  username: string;
  email: string;
  role: AuthRole;
  token: string;
  refreshToken?: string;
}

export interface RealWorldUserEnvelope {
  user: RealWorldUserResponse;
}

export type { AuthSession } from '@org/shared/auth-contracts';

export function mapRealWorldUserResponse(
  response: RealWorldUserEnvelope,
  refreshTokenFallback?: string
): AuthSession {
  const { id, username, role, token } = response.user;
  const refreshToken = response.user.refreshToken ?? refreshTokenFallback;
  if (!refreshToken) {
    throw new Error('RealWorld response did not include a refresh token.');
  }
  return {
    accessToken: token,
    refreshToken,
    principal: {
      id: String(id),
      username,
      roles: [role],
    },
  };
}

export interface AuthTokenStorage {
  getToken(): string | null;
  getRefreshToken(): string | null;
  setTokens(accessToken: string, refreshToken: string): void;
  clear(): void;
}

class BrowserAuthTokenStorage implements AuthTokenStorage {
  private readonly accessTokenKey = 'shop-auth-access-token';
  private readonly refreshTokenKey = 'shop-auth-refresh-token';
  private inMemoryToken: string | null = null;
  private inMemoryRefreshToken: string | null = null;

  getToken(): string | null {
    if (typeof sessionStorage === 'undefined') {
      return this.inMemoryToken;
    }
    return sessionStorage.getItem(this.accessTokenKey);
  }

  getRefreshToken(): string | null {
    if (typeof sessionStorage === 'undefined') {
      return this.inMemoryRefreshToken;
    }
    return sessionStorage.getItem(this.refreshTokenKey);
  }

  setTokens(accessToken: string, refreshToken: string): void {
    this.inMemoryToken = accessToken;
    this.inMemoryRefreshToken = refreshToken;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(this.accessTokenKey, accessToken);
      sessionStorage.setItem(this.refreshTokenKey, refreshToken);
    }
  }

  clear(): void {
    this.inMemoryToken = null;
    this.inMemoryRefreshToken = null;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(this.accessTokenKey);
      sessionStorage.removeItem(this.refreshTokenKey);
    }
  }
}

export const AUTH_TOKEN_STORAGE = new InjectionToken<AuthTokenStorage>(
  'AUTH_TOKEN_STORAGE',
  { providedIn: 'root', factory: () => new BrowserAuthTokenStorage() }
);

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(AUTH_TOKEN_STORAGE).getToken();
  return next(
    token
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request
  );
};

const apiUrl = 'http://localhost:3333/api';

@Injectable({ providedIn: 'root' })
export class RealWorldAuthAdapter {
  private readonly http = inject(HttpClient);
  private readonly tokenStorage = inject(AUTH_TOKEN_STORAGE);

  login(email: string, password: string): Observable<AuthSession> {
    return this.http
      .post<RealWorldUserEnvelope>(`${apiUrl}/users/login`, { user: { email, password } })
      .pipe(map((response) => mapRealWorldUserResponse(response)));
  }

  register(username: string, email: string, password: string): Observable<AuthSession> {
    return this.http
      .post<RealWorldUserEnvelope>(`${apiUrl}/users`, {
        user: { username, email, password },
      })
      .pipe(map((response) => mapRealWorldUserResponse(response)));
  }

  currentUser(): Observable<AuthSession> {
    return this.http
      .get<RealWorldUserEnvelope>(`${apiUrl}/user`)
      .pipe(
        map((response) =>
          mapRealWorldUserResponse(response, this.tokenStorage.getRefreshToken() ?? undefined)
        )
      );
  }

  refresh(refreshToken: string): Observable<AuthSession> {
    return this.http
      .post<RealWorldUserEnvelope>(`${apiUrl}/users/refresh`, {
        user: { refreshToken },
      })
      .pipe(map((response) => mapRealWorldUserResponse(response)));
  }

  logout(refreshToken: string): Observable<void> {
    return this.http.post<void>(`${apiUrl}/users/logout`, {
      user: { refreshToken },
    });
  }
}

@Injectable({ providedIn: 'root' })
export class AuthFacade {
  private readonly adapter = inject(RealWorldAuthAdapter);
  private readonly tokenStorage = inject(AUTH_TOKEN_STORAGE);
  private readonly sessionState = signal<AuthSession | null>(null);

  readonly session = this.sessionState.asReadonly();
  readonly principal = computed(() => this.sessionState()?.principal ?? null);
  readonly isAuthenticated = computed(() => this.sessionState() !== null);

  login(email: string, password: string): Observable<AuthSession> {
    return this.adapter.login(email, password).pipe(tap((session) => this.setSession(session)));
  }

  register(username: string, email: string, password: string): Observable<AuthSession> {
    return this.adapter
      .register(username, email, password)
      .pipe(tap((session) => this.setSession(session)));
  }

  refresh(): Observable<AuthSession> {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token is available.'));
    }
    return this.adapter
      .refresh(refreshToken)
      .pipe(tap((session) => this.setSession(session)));
  }

  currentUser(): Observable<AuthSession> {
    return this.adapter
      .currentUser()
      .pipe(tap((session) => this.setSession(session)));
  }

  logout(): Observable<void> {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      this.clearSession();
      return of(void 0);
    }
    return this.adapter.logout(refreshToken).pipe(finalize(() => this.clearSession()));
  }

  private setSession(session: AuthSession): void {
    this.tokenStorage.setTokens(session.accessToken, session.refreshToken);
    this.sessionState.set(session);
  }

  private clearSession(): void {
    this.tokenStorage.clear();
    this.sessionState.set(null);
  }
}

export function provideShopAuth() {
  return makeEnvironmentProviders([
    provideHttpClient(withInterceptors([authInterceptor])),
    AuthFacade,
    RealWorldAuthAdapter,
  ]);
}
