import { NextResponse } from 'next/server';
import { getFrameAncestorsDirective } from '@/lib/embed-policy';

/**
 * Restricts which sites may embed `/chat-widget` in an iframe (CSP frame-ancestors).
 * Configure `ALLOWED_EMBED_ORIGINS` in `.env` / Vercel.
 */
export function middleware() {
  const response = NextResponse.next();
  const directive = getFrameAncestorsDirective();
  response.headers.set(
    'Content-Security-Policy',
    `frame-ancestors ${directive}`
  );
  return response;
}

export const config = {
  matcher: ['/chat-widget', '/chat-widget/:path*'],
};
