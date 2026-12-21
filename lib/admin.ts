import { isAuthenticated } from './auth';
import { jsonError } from './http';

/** Upload limit. Vercel's serverless functions accept request bodies up to ~4.5 MB. */
export const MAX_UPLOAD_BYTES = (Number(process.env.MAX_UPLOAD_MB) || 4) * 1024 * 1024;

/** Whether Supabase is configured, which the dashboard needs. */
export function isStorageConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL && (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

/** Returns an error response unless the request comes from a signed-in admin. */
export async function requireAdmin(): Promise<Response | null> {
  if (!(await isAuthenticated('admin'))) {
    return jsonError(401, 'Unauthorized', 'Admin sign-in required.');
  }
  if (!isStorageConfigured()) {
    return jsonError(500, 'Server misconfigured', 'SUPABASE_URL and SUPABASE_SECRET_KEY must be set.');
  }
  return null;
}
