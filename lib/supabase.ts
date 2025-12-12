import { createClient } from '@supabase/supabase-js';

/**
 * Get the Supabase URL from environment variables.
 * Throws an error if not found.
 */
function getSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL;
  if (!url) {
    throw new Error(
      'SUPABASE_URL environment variable is not set. ' +
      'Please add it to your .env.local file. ' +
      'You can find it in Supabase Dashboard > Settings > API > Project URL'
    );
  }
  return url;
}

/**
 * Get the secret API key for server-side operations.
 * Supports both new (SUPABASE_SECRET_KEY) and legacy (SUPABASE_SERVICE_ROLE_KEY) names.
 * Throws an error if not found.
 */
function getSupabaseSecretKey(): string {
  // Try new key name first
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (secretKey) {
    return secretKey;
  }

  // Fallback to legacy key name for backward compatibility
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey) {
    console.warn(
      '⚠️  Using legacy SUPABASE_SERVICE_ROLE_KEY. ' +
      'Please migrate to SUPABASE_SECRET_KEY. ' +
      'Find it in Supabase Dashboard > Settings > API > Secret API key'
    );
    return serviceRoleKey;
  }

  throw new Error(
    'Supabase secret key not found. Please set SUPABASE_SECRET_KEY in your .env.local file. ' +
    'You can find it in Supabase Dashboard > Settings > API > "Publishable and secret API keys" > Secret key. ' +
    'Note: This replaces the legacy SUPABASE_SERVICE_ROLE_KEY.'
  );
}

/**
 * Get the publishable API key for client-side operations.
 * Supports both new (SUPABASE_PUBLISHABLE_KEY) and legacy (SUPABASE_ANON_KEY) names.
 */
function getSupabasePublishableKey(): string {
  // Try new key name first
  const publishableKey = 
    process.env.SUPABASE_PUBLISHABLE_KEY || 
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (publishableKey) {
    return publishableKey;
  }

  // Fallback to legacy key name for backward compatibility
  const anonKey = 
    process.env.SUPABASE_ANON_KEY || 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (anonKey) {
    console.warn(
      '⚠️  Using legacy SUPABASE_ANON_KEY. ' +
      'Please migrate to SUPABASE_PUBLISHABLE_KEY. ' +
      'Find it in Supabase Dashboard > Settings > API > Publishable API key'
    );
    return anonKey;
  }

  // Return empty string if not found (client might not need it)
  return '';
}

/**
 * Supabase admin client for server-side operations.
 * Uses secret API key for full database access (bypasses RLS).
 * 
 * ⚠️ WARNING: Never expose this client to the client-side.
 * Only use in API routes, server components, and server actions.
 */
export const supabaseAdmin = createClient(
  getSupabaseUrl(),
  getSupabaseSecretKey(),
  {
    auth: {
      persistSession: false,
    },
  }
);

/**
 * Supabase client for client-side operations (if needed later).
 * Uses publishable key and respects Row Level Security (RLS).
 */
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || getSupabaseUrl(),
  getSupabasePublishableKey() || getSupabaseSecretKey(), // Fallback to secret if publishable not set
  {
    auth: {
      persistSession: false,
    },
  }
);

// Type definitions for our database tables
export type Document = {
  id: string;
  title: string;
  slug: string | null;
  created_at: string;
  meta: Record<string, unknown> | null;
};

export type DocumentChunk = {
  id: string;
  document_id: string;
  chunk_index: number;
  content: string;
  embedding: number[] | null;
  created_at: string;
};

