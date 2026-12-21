import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * Lightweight password protection with two independent scopes:
 *
 * - `chat`  — optional. When `AUTH_PASSWORD` is set, visitors must enter it to chat.
 * - `admin` — the dashboard at /admin. Disabled entirely unless `ADMIN_PASSWORD` is set.
 *
 * On success we store an HMAC of the password (never the password itself) in an
 * httpOnly cookie. Changing a password invalidates every session for that scope.
 */

export type AuthScope = 'chat' | 'admin';

interface ScopeConfig {
  envVar: string;
  cookieName: string;
  maxAge: number;
}

const SCOPES: Record<AuthScope, ScopeConfig> = {
  chat: { envVar: 'AUTH_PASSWORD', cookieName: 'chat_auth', maxAge: 60 * 60 * 24 * 7 },
  admin: { envVar: 'ADMIN_PASSWORD', cookieName: 'admin_auth', maxAge: 60 * 60 * 12 },
};

function getConfiguredPassword(scope: AuthScope): string | null {
  return process.env[SCOPES[scope].envVar] || null;
}

/** Whether the visitor chat is password protected. */
export function isAuthRequired(): boolean {
  return getConfiguredPassword('chat') !== null;
}

/** Whether the admin dashboard is enabled (ADMIN_PASSWORD is set). */
export function isAdminEnabled(): boolean {
  return getConfiguredPassword('admin') !== null;
}

/** Derives the cookie token for a password. Exported for tests. */
export function createAuthToken(password: string, scope: AuthScope = 'chat'): string {
  return createHmac('sha256', password).update(`pdf-chatbot:${scope}:v1`).digest('hex');
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) {
    return false;
  }
  return timingSafeEqual(bufferA, bufferB);
}

/**
 * Checks the current request's auth cookie for a scope.
 * The chat scope is open when no password is set; the admin scope is closed.
 */
export async function isAuthenticated(scope: AuthScope = 'chat'): Promise<boolean> {
  // Read cookies first so pages using this are always rendered per request,
  // even when passwords are only set at runtime.
  const cookieStore = await cookies();
  const password = getConfiguredPassword(scope);
  if (password === null) {
    return scope === 'chat';
  }

  const token = cookieStore.get(SCOPES[scope].cookieName)?.value;
  return token !== undefined && safeEqual(token, createAuthToken(password, scope));
}

/** Verifies a password and, if correct, sets the auth cookie. */
export async function authenticate(candidate: string, scope: AuthScope = 'chat'): Promise<boolean> {
  const password = getConfiguredPassword(scope);
  if (password === null) {
    return scope === 'chat';
  }

  if (!safeEqual(createAuthToken(candidate, scope), createAuthToken(password, scope))) {
    return false;
  }

  const { cookieName, maxAge } = SCOPES[scope];
  const cookieStore = await cookies();
  cookieStore.set(cookieName, createAuthToken(password, scope), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: scope === 'admin' ? 'strict' : 'lax',
    maxAge,
    path: '/',
  });

  return true;
}

/** Clears the auth cookie for a scope. */
export async function logout(scope: AuthScope = 'chat'): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SCOPES[scope].cookieName);
}
