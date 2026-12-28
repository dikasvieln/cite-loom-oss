import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthFacade, AUTH_TOKEN_STORAGE, authInterceptor, mapRealWorldUserResponse } from './auth.service';
import type { AuthTokenStorage } from './auth.service';

describe('RealWorld auth adapter', () => {
  let httpMock: HttpTestingController;
  let tokenStorage: AuthTokenStorage & {
    token: string | null;
    refreshToken: string | null;
  };

  beforeEach(() => {
    tokenStorage = {
      token: null,
      getToken() {
        return this.token;
      },
      getRefreshToken() {
        return this.refreshToken;
      },
      refreshToken: null,
      setTokens(token: string, refreshToken: string) {
        this.token = token;
        this.refreshToken = refreshToken;
      },
      clear() {
        this.token = null;
        this.refreshToken = null;
      },
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AUTH_TOKEN_STORAGE, useValue: tokenStorage },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('maps a RealWorld user response to the shared principal contract', () => {
    expect(
      mapRealWorldUserResponse({
        user: {
          id: 17,
          username: 'ada',
          email: 'ada@example.com',
          role: 'admin',
          token: 'realworld-token',
          refreshToken: 'realworld-refresh-token',
        },
      })
    ).toEqual({
      accessToken: 'realworld-token',
      refreshToken: 'realworld-refresh-token',
      principal: { id: '17', username: 'ada', roles: ['admin'] },
    });
  });

  it('stores the RealWorld token, exposes the principal, and sends it on authenticated requests', () => {
    const auth = TestBed.inject(AuthFacade);
    let loggedIn = false;

    auth.login('ada@example.com', 'password123').subscribe(() => {
      loggedIn = true;
    });
    const login = httpMock.expectOne('http://localhost:3333/api/users/login');
    expect(login.request.body).toEqual({
      user: { email: 'ada@example.com', password: 'password123' },
    });
    login.flush({
      user: {
        id: 17,
        username: 'ada',
        email: 'ada@example.com',
        role: 'user',
        token: 'realworld-token',
        refreshToken: 'realworld-refresh-token',
      },
    });

    expect(loggedIn).toBe(true);
    expect(tokenStorage.token).toBe('realworld-token');
    expect(tokenStorage.refreshToken).toBe('realworld-refresh-token');
    expect(auth.principal()).toEqual({ id: '17', username: 'ada', roles: ['user'] });

    auth.currentUser().subscribe();
    const currentUser = httpMock.expectOne('http://localhost:3333/api/user');
    expect(currentUser.request.headers.get('Authorization')).toBe('Bearer realworld-token');
    currentUser.flush({
      user: {
        id: 17,
        username: 'ada',
        email: 'ada@example.com',
        role: 'user',
        token: 'realworld-token',
      },
    });

    auth.refresh().subscribe();
    const refresh = httpMock.expectOne('http://localhost:3333/api/users/refresh');
    expect(refresh.request.body).toEqual({ user: { refreshToken: 'realworld-refresh-token' } });
    expect(refresh.request.headers.get('Authorization')).toBe('Bearer realworld-token');
    refresh.flush({
      user: {
        id: 17,
        username: 'ada',
        email: 'ada@example.com',
        role: 'user',
        token: 'new-access-token',
        refreshToken: 'new-refresh-token',
      },
    });
    expect(tokenStorage.token).toBe('new-access-token');
    expect(tokenStorage.refreshToken).toBe('new-refresh-token');

    auth.logout().subscribe();
    const logout = httpMock.expectOne('http://localhost:3333/api/users/logout');
    expect(logout.request.body).toEqual({ user: { refreshToken: 'new-refresh-token' } });
    logout.flush(null);
    expect(auth.isAuthenticated()).toBe(false);
    expect(tokenStorage.token).toBeNull();
    expect(tokenStorage.refreshToken).toBeNull();
  });
});
