import { cookies } from 'next/headers';
import { APP_CONFIG } from './config';

const AUTH_COOKIE_NAME = 'chat_auth';
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * Checks if the user is authenticated via password.
 * 
 * @returns true if authenticated, false otherwise
 */
export async function isAuthenticated(): Promise<boolean> {
  if (!APP_CONFIG.authRequired) {
    return true; // No auth required
  }

  const cookieStore = await cookies();
  const authCookie = cookieStore.get(AUTH_COOKIE_NAME);
  
  if (!authCookie) {
    return false;
  }

  // Verify the cookie value matches the password
  const expectedPassword = process.env.AUTH_PASSWORD;
  if (!expectedPassword) {
    return false; // No password set, but auth is required
  }

  return authCookie.value === expectedPassword;
}

/**
 * Sets the authentication cookie after successful password verification.
 * 
 * @param password - The password to verify
 * @returns true if password is correct and cookie was set, false otherwise
 */
export async function authenticate(password: string): Promise<boolean> {
  if (!APP_CONFIG.authRequired) {
    return true; // No auth required
  }

  const expectedPassword = process.env.AUTH_PASSWORD;
  if (!expectedPassword) {
    return false; // No password configured
  }

  if (password !== expectedPassword) {
    return false; // Wrong password
  }

  // Set the auth cookie
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, password, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: '/',
  });

  return true;
}

/**
 * Clears the authentication cookie (logout).
 */
export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

