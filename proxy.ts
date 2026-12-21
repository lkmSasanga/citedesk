import { NextResponse } from 'next/server';
import { getFrameAncestorsDirective } from '@/lib/embed-policy';

/**
 * Restricts which sites may embed `/chat-widget` in an iframe, using the CSP
 * `frame-ancestors` directive. Configure with `ALLOWED_EMBED_ORIGINS`.
 */
export function proxy() {
  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', `frame-ancestors ${getFrameAncestorsDirective()}`);
  return response;
}

export const config = {
  matcher: ['/chat-widget', '/chat-widget/:path*'],
};
