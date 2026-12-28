export type AuthRole = 'user' | 'admin';

export interface AuthenticatedPrincipal {
  id: string;
  username: string;
  roles: readonly AuthRole[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  principal: AuthenticatedPrincipal;
}
