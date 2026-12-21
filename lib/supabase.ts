import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client.
 *
 * Uses the secret key, which bypasses Row Level Security, so it must never be
 * imported into client components. The client is created lazily so that
 * importing this module never throws (e.g. during `next build` without env vars).
 */

let adminClient: SupabaseClient | null = null;

function requireEnv(name: string, hint: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. ${hint}`);
  }
  return value;
}

function getSecretKey(): string {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (secretKey) {
    return secretKey;
  }

  // Legacy name, kept for older Supabase projects.
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey) {
    return serviceRoleKey;
  }

  throw new Error(
    'SUPABASE_SECRET_KEY is not set. Find it in Supabase Dashboard > Project Settings > API Keys > Secret keys.'
  );
}

export function getSupabaseAdmin(): SupabaseClient {
  if (!adminClient) {
    const url = requireEnv(
      'SUPABASE_URL',
      'Find it in Supabase Dashboard > Project Settings > Data API > Project URL.'
    );
    adminClient = createClient(url, getSecretKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return adminClient;
}
