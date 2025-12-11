import { createClient } from '@supabase/supabase-js';

/**
 * Supabase admin client for server-side operations.
 * Uses service role key for full database access (bypasses RLS).
 * 
 * ⚠️ WARNING: Never expose this client to the client-side.
 * Only use in API routes, server components, and server actions.
 */
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
    },
  }
);

/**
 * Supabase client for client-side operations (if needed later).
 * Uses anon key and respects Row Level Security (RLS).
 */
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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

