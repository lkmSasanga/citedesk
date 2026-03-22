/**
 * Build CSP `frame-ancestors` sources for embed security.
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors
 */

const SELF = "'self'";

function parseOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    // Only scheme + host + port (no path) — required for frame-ancestors
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * Returns space-separated list for `Content-Security-Policy: frame-ancestors ...`
 *
 * - If `ALLOW_EMBED_ANYWHERE=true` (dev only): `*` — any site may iframe (insecure).
 * - Else if `ALLOWED_EMBED_ORIGINS` is set: `'self'` + validated origins.
 * - Else: `'self'` only (same deployment, e.g. `/embed-demo`).
 */
export function getFrameAncestorsDirective(): string {
  if (process.env.ALLOW_EMBED_ANYWHERE === 'true') {
    return '*';
  }

  const raw = process.env.ALLOWED_EMBED_ORIGINS ?? '';
  const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const origins = new Set<string>();

  for (const part of parts) {
    const o = parseOrigin(part);
    if (o) origins.add(o);
  }

  if (origins.size === 0) {
    return SELF;
  }

  return [SELF, ...Array.from(origins).sort()].join(' ');
}
