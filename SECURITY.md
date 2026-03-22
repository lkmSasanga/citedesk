# Security notes (embed + API)

## Iframe embedding (`/chat-widget`)

- **`frame-ancestors`** (CSP) is set in `middleware.ts` for `/chat-widget` using `lib/embed-policy.ts`.
- Configure **`ALLOWED_EMBED_ORIGINS`** with your customers’ site origins (scheme + host + port, no path).
- **`ALLOW_EMBED_ANYWHERE=true`** allows any site to embed — use only for local demos, never in production.

## Chat API (`POST /api/chat`)

- Embedding policy does **not** authenticate API callers: anyone who can reach your deployment can call `/api/chat` unless you add controls.
- For client-facing products, consider:
  - **Rate limiting** (Vercel Edge, Upstash, etc.)
  - Optional **server-side token** or **signed embed tokens** for high-risk deployments
  - **`AUTH_PASSWORD`** / gating for private demos
  - **Usage / budget caps** on OpenAI

## Secrets

- Never commit `.env.local` or API keys.
- Rotate keys if exposed.
