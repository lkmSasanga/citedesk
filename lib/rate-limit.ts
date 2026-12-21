import { createHash } from 'node:crypto';
import { getSupabaseAdmin } from './supabase';

export interface RateLimitConfig {
  /** Requests allowed per window. 0 disables rate limiting. */
  max: number;
  windowSeconds: number;
}

/** Best-effort client identifier. Vercel and most proxies set x-forwarded-for. */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown';
}

/** Hashes the identifier so raw IP addresses are never stored. */
export function rateLimitKey(scope: string, clientId: string): string {
  return `${scope}:${createHash('sha256').update(clientId).digest('hex').slice(0, 32)}`;
}

/**
 * Counts a request against a fixed-window limit stored in Postgres, so it works
 * across serverless instances. Fails open (allows the request) if the database
 * is unavailable, so a misconfiguration never takes the chat down.
 */
export async function checkRateLimit(key: string, config: RateLimitConfig): Promise<boolean> {
  if (config.max <= 0) return true;

  const { data, error } = await getSupabaseAdmin().rpc('check_rate_limit', {
    p_key: key,
    p_limit: config.max,
    p_window_seconds: config.windowSeconds,
  });

  if (error) {
    console.warn(`[rate-limit] Check failed, allowing request: ${error.message}`);
    return true;
  }
  return data === true;
}
