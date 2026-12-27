import { readonly, ref } from 'vue';
import {
  AuthApiError,
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
  type AuthUser,
} from './authApi';

const tokenKey = 'am-portfolio.auth-token';
const user = ref<AuthUser | null>(null);

function storage() {
  if (typeof window === 'undefined') {
    throw new Error('Authentication storage is only available in the browser.');
  }
  return window;
}

function saveToken(token: string, rememberMe: boolean): void {
  const browser = storage();
  browser.localStorage.removeItem(tokenKey);
  browser.sessionStorage.removeItem(tokenKey);
  const target = rememberMe ? browser.localStorage : browser.sessionStorage;
  target.setItem(tokenKey, token);
}

function clearToken(): void {
  const browser = storage();
  browser.localStorage.removeItem(tokenKey);
  browser.sessionStorage.removeItem(tokenKey);
}

async function loginUser(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<void> {
  const authenticatedUser = await loginRequest(email, password);
  saveToken(authenticatedUser.token, rememberMe);
  user.value = authenticatedUser;
}

async function registerUser(
  username: string,
  email: string,
  password: string
): Promise<void> {
  const authenticatedUser = await registerRequest(username, email, password);
  saveToken(authenticatedUser.token, false);
  user.value = authenticatedUser;
}

async function restoreSession(): Promise<void> {
  const browser = storage();
  const token =
    browser.localStorage.getItem(tokenKey) ??
    browser.sessionStorage.getItem(tokenKey);
  if (!token) {
    user.value = null;
    return;
  }

  try {
    user.value = await getCurrentUser(token);
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) {
      clearToken();
      user.value = null;
      return;
    }
    throw error;
  }
}

function logout(): void {
  clearToken();
  user.value = null;
}

export function useAuthStore() {
  return {
    user: readonly(user),
    login: loginUser,
    register: registerUser,
    restore: restoreSession,
    logout,
  };
}
