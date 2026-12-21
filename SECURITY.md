# Security Policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report them privately through [GitHub Security Advisories](https://github.com/lkmSasanga/pdf-chatbot/security/advisories/new) or by email to **lkmsasanga@gmail.com**. Include steps to reproduce and the potential impact. You can expect an initial reply within a few days.

## Supported versions

Security fixes are applied to the latest version on the `main` branch.

## How the app protects itself

### Secrets

- `OPENAI_API_KEY`, `SUPABASE_SECRET_KEY`, `ADMIN_PASSWORD` and `AUTH_PASSWORD` are only read on the server. Never prefix them with `NEXT_PUBLIC_`, and never commit `.env.local`.
- The Supabase secret key bypasses Row Level Security. `supabase/schema.sql` enables RLS with no policies on every table, so the public key cannot read your documents, logs or rate-limit data.
- Rotate keys immediately if they are exposed.

### Admin dashboard

- `/admin` and `/api/admin/*` are disabled unless `ADMIN_PASSWORD` is set. Use a long, random password.
- The admin cookie stores an HMAC of the password (never the password itself), is `httpOnly`, `SameSite=Strict`, and expires after 12 hours. Changing the password signs everyone out.
- Uploads are limited by type (`.pdf`, `.txt`, `.md`) and size (`MAX_UPLOAD_MB`).
- The dashboard has no brute-force lockout. Put it behind your host's firewall or a VPN if that matters for your deployment.

### The chat API

- `POST /api/chat` is public unless `AUTH_PASSWORD` is set, because the widget needs to reach it.
- Each visitor is rate limited (`RATE_LIMIT_MAX` per `RATE_LIMIT_WINDOW_SECONDS`) using counters in Postgres, which work across serverless instances. Visitors are identified by a hash of their IP address.
- Message length and conversation history are capped to keep request costs bounded.
- Also set a **monthly spending limit** in your OpenAI account.

### Embedding

- `/chat-widget` sends a `Content-Security-Policy: frame-ancestors` header based on `ALLOWED_EMBED_ORIGINS`. Every other page can only be framed by your own site.
- `ALLOW_EMBED_ANYWHERE=true` is for local testing only.
- Answers are rendered as Markdown with raw HTML disabled.

### Data

- Indexed documents are sent to OpenAI for embeddings, and relevant passages are sent with each question.
- With `LOG_CHATS=true` (the default), questions and answers are stored in your Supabase project.
