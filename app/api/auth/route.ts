import { authenticate, logout, type AuthScope } from '@/lib/auth';
import { jsonError } from '@/lib/http';

export const runtime = 'nodejs';

function parseScope(value: unknown): AuthScope {
  return value === 'admin' ? 'admin' : 'chat';
}

/** POST /api/auth — verifies a password and sets the auth cookie for `scope`. */
export async function POST(req: Request) {
  let body: { password?: unknown; scope?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, 'Invalid request body');
  }

  const { password } = body;
  if (typeof password !== 'string' || password.length === 0 || password.length > 256) {
    return jsonError(400, 'Password is required');
  }

  if (!(await authenticate(password, parseScope(body.scope)))) {
    return jsonError(401, 'Invalid password');
  }

  return Response.json({ success: true });
}

/** DELETE /api/auth?scope=admin — signs out of a scope. */
export async function DELETE(req: Request) {
  await logout(parseScope(new URL(req.url).searchParams.get('scope')));
  return Response.json({ success: true });
}
