import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // pdf-parse loads pdf.js at runtime; keep it out of the server bundle.
  serverExternalPackages: ['pdf-parse'],
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Everything except the embeddable widget may only be framed by this site.
      // `/chat-widget` gets its frame-ancestors policy from `proxy.ts`.
      {
        source: '/((?!chat-widget).*)',
        headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      // Let any website load the embed script, and keep it fresh after deploys.
      {
        source: '/widget.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=300, stale-while-revalidate=86400' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
    ];
  },
};

export default nextConfig;
