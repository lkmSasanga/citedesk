# Docs AI Chatbot Boilerplate

Reusable boilerplate for a **"chat with your docs"** AI chatbot.

This project is designed to power my Fiverr gig:
> AI chatbot that lets users **chat with PDFs / documents**, with fast delivery and simple branding.

The goal is to build once, then **reuse** this project for multiple clients with minimal changes (docs + branding + deployment).

---

## 🎯 Project Goals

- Build a **Next.js + Vercel AI SDK** app that:
  - Lets users ask questions about their **PDFs / text docs**
  - Uses **RAG (Retrieval-Augmented Generation)** on Supabase/pgvector
  - Streams responses like ChatGPT
- Make it easy to:
  - Change **branding** via a single config file
  - Index 1–5 docs per project with a CLI script
  - Deploy to **Vercel** (my account or the client's)
- Keep the code **simple, clean and well-documented** so I can hand over source to clients.

---

## ✨ Features (v1 scope)

- ChatGPT-style **chat UI** (input, history, streaming)
- **RAG** pipeline:
  - PDF → text
  - text → chunks
  - chunks → embeddings
  - vector search for relevant context
- **Supabase + pgvector** as vector store
- **Branding config** (`APP_CONFIG`) for:
  - App name
  - Primary color
  - Empty-state headline / subtext
  - Logo URL
- **Single-dataset per deployment** (simple and Fiverr-friendly)
- Optional **simple password protection** (for Premium package)
- Ready to be reused as:
  - Hosted demo link
  - Embedded iframe in websites
  - Deployed on client's own Vercel project

---

## 🏗️ Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **AI SDK:** Vercel AI SDK (`ai`)
- **Models:** OpenAI (GPT-4o / gpt-4o-mini / similar)
- **Vector DB:** Supabase (Postgres + `pgvector`)
- **Storage:** Supabase tables: `documents`, `document_chunks`
- **Parsing:** Node PDF library (`pdf-parse`)
- **Styling:** Tailwind CSS

---

## 🧱 Architecture Overview

### High-level flow

1. Client uploads docs (outside the app).
2. I run `scripts/index-doc.ts` locally:
   - Read PDF file
   - Extract text
   - Chunk text
   - Create embeddings via OpenAI
   - Store chunks + embeddings in Supabase
3. User opens the web app:
   - Sees branded chat page
4. User asks a question:
   - Chat API embeds query
   - Finds similar chunks using vector search
   - Sends context + question to OpenAI via Vercel AI SDK
   - Streams answer back to UI

### Important modules

- `lib/config.ts` – branding + feature flags
- `lib/pdf/` – PDF → text
- `lib/rag/chunking.ts` – text → chunks
- `lib/rag/embeddings.ts` – text → embeddings
- `lib/rag/query.ts` – vector similarity search
- `lib/supabase.ts` – Supabase client
- `lib/auth.ts` – optional password guard
- `scripts/index-doc.ts` – CLI for indexing docs
- `app/api/chat/route.ts` – chat API using Vercel AI SDK
- `app/page.tsx` + `components/ChatUI/*` – frontend chat UI

---

## 🧩 Routes (full page vs embed preview)

| Route | Purpose |
|--------|---------|
| `/` | Full-page chat (default product experience) |
| `/chat-widget` | Compact chat UI for **iframe / widget** embeds (same behavior, tighter chrome) |
| `/embed-demo` | **Local preview**: fake “client website” + bottom-right widget loading `/chat-widget` in an iframe |

### Embedding on WordPress, Webflow, Shopify, etc.

Yes. Any platform that allows a **custom HTML** block (or script) can host the widget:

1. Deploy this app (e.g. Vercel) and note the public URL, e.g. `https://your-chatbot.vercel.app`.
2. Add an **iframe** pointing at the widget route:

```html
<iframe
  src="https://your-chatbot.vercel.app/chat-widget"
  title="Chat"
  width="400"
  height="620"
  style="border:0;border-radius:16px;max-width:100%;"
  allow="clipboard-write"
></iframe>
```

Adjust width/height and wrap in a fixed bottom-right container if you want a floating widget (CSS on the parent site).

### Who is allowed to embed? (`frame-ancestors`)

`/chat-widget` sends a **`Content-Security-Policy: frame-ancestors ...`** header so only listed **origins** may iframe it (browsers block other sites).

| Env | Behavior |
|-----|----------|
| *(unset)* | Only **`'self'`** — same deployment can iframe (e.g. `/embed-demo` on the same domain). |
| `ALLOWED_EMBED_ORIGINS` | Comma-separated origins, e.g. `https://www.client.com,https://client.com` — those sites **plus** `'self'` may embed. |
| `ALLOW_EMBED_ANYWHERE=true` | **`frame-ancestors *`** — any site may embed (**insecure**; local testing only). |

Set `ALLOWED_EMBED_ORIGINS` in `.env.local` (local) and in Vercel **Environment Variables** (production).

**Note:** This protects **who can embed the UI**. Your **API** (`/api/chat`) is separate: rate limiting, auth, and API keys are still important for production (see `SECURITY.md`).

---

## 🗄️ Database Schema (Supabase / Postgres)

```sql
create extension if not exists vector;

create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  created_at timestamptz default now(),
  meta jsonb
);

create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  chunk_index int not null,
  content text not null,
  embedding vector(1536),
  created_at timestamptz default now()
);

create index on document_chunks using ivfflat (embedding vector_cosine_ops);
create index on document_chunks(document_id, chunk_index);
```

(Extra tables like `chat_logs` can be added later.)

---

## ⚙️ Environment Variables

Create a `.env.local` file based on `.env.example`:

```env
# OpenAI
OPENAI_API_KEY=

# App config (some also exposed as NEXT_PUBLIC_*)
NEXT_PUBLIC_APP_NAME="Docs AI Chat"
CHAT_MODEL=gpt-4o-mini
RAG_TOP_K=5

# Supabase
SUPABASE_URL=
SUPABASE_SECRET_KEY=
SUPABASE_PUBLISHABLE_KEY=

# Simple password auth (optional)
AUTH_PASSWORD=
```

Copy to `.env.local` for local dev and configure the same values in Vercel for deployment.

---

## 🚀 Getting Started (Local)

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

```bash
cp .env.example .env.local
# Fill in OpenAI + Supabase values
```

### 3. Set up Supabase database

Run the SQL schema from `prisma-or-sql/schema.sql` in your Supabase SQL editor to create the required tables and indexes.

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Initially the app may not answer anything until at least one document is indexed.

---

## 📄 Indexing Documents (RAG Setup)

This is what you'll run per client.

### 1. Place file(s)

Put client documents into a local folder (e.g. `docs/`):

```text
docs/
  client-hr-policy.pdf
```

### 2. Run indexing script

```bash
npm run index-doc -- --path=docs/client-hr-policy.pdf --title="Client HR Policy"
```

The script will:

- Parse PDF → text
- Chunk text
- Create embeddings
- Insert into `documents` and `document_chunks` tables

**Usage:**

```bash
npm run index-doc -- --path=<path-to-pdf> --title="Document Title" [--slug=optional-slug]
```

---

## 💬 Chat API (RAG + OpenAI)

`app/api/chat/route.ts`:

- Accepts messages from `useChat` (Vercel AI SDK)
- For the latest user message:
  - Embeds question
  - Fetches top-K chunks from `document_chunks` via vector search
  - Builds system + user prompt with context
  - Streams answer back using `streamText` / `toDataStreamResponse()`

**System prompt** should clearly say:
> "Answer only using provided context. If not available, say you don't know."

---

## 🖥️ Chat UI

`app/page.tsx` + `components/ChatUI/*` should:

- Use `useChat` from Vercel AI SDK
- Show:
  - Header with logo + app name from `APP_CONFIG`
  - Conversation history with roles (user/assistant)
  - Streaming response indicator
  - Message input box

**Optional:**

- Empty-state headline + subtext (`welcomeHeadline` / `welcomeSubtext`, or `NEXT_PUBLIC_*` overrides)
- Footer line under the chat input

---

## 🎨 Branding & Configuration

All client-specific branding should live in `lib/config.ts`:

```typescript
export const APP_CONFIG = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'Docs AI Chat',
  primaryColor: '#2563eb',
  logoUrl: '/logo-default.png',
  welcomeHeadline: 'How can we help?',
  welcomeSubtext: 'Responses are drawn from your uploaded materials—ask in plain language.',
  authRequired: false, // true for Premium
};
```

For each new client, you only need to:

1. Update `APP_CONFIG` values
2. Drop logo into `public/`
3. Set `.env` values (OpenAI, Supabase, etc.)
4. Re-run indexing script for their docs
5. Deploy to Vercel

---

## 🔐 Simple Auth (Premium)

Goal: very light protection (no full auth system).

- If `APP_CONFIG.authRequired === false`:
  - Show chat directly
- If `true`:
  - Check browser cookie for `AUTH_PASSWORD`
  - If missing/wrong, show password form first
  - Store a short-lived cookie on success

---

## 📦 Per-Client Workflow (Fiverr Orders)

For a new Fiverr order:

1. **Duplicate this template repo** → new project
2. **Create `.env.local`** for that client
3. **Place client docs** into `docs/`
4. **Run index-doc script**
5. **Adjust `APP_CONFIG`** (name, colors, welcome message, logo)
6. **Deploy to:**
   - My Vercel (Basic / Standard)
   - Client's Vercel (Premium)
7. **Test:**
   - 3–5 correct questions
   - 1–2 out-of-scope questions
8. **Deliver:**
   - URL (and embed snippet for Standard/Premium)
   - Short usage notes
   - For Premium: basic README notes for the client

---

## 📚 Study & Improvement Backlog

Things to read / iterate on while using this boilerplate.

### RAG / AI

- **RAG best practices:**
  - Chunk size & overlap
  - Handling long docs
  - Reducing hallucinations
- **OpenAI embedding models** (`text-embedding-3-small` vs others)
- **Prompt engineering** for:
  - Strictly context-only answers
  - Citing snippets or page references (future improvement)

### Vercel AI SDK

- `useChat` hook options (abort, max tokens, etc.)
- `streamText` and response streaming patterns
- Error handling and UI feedback for slow / failed requests

### Supabase / pgvector

- Tuning IVFFlat index parameters
- Efficient similarity search queries
- Security basics (service role vs anon key usage)

### Next.js & DX

- App Router patterns for APIs & server components
- Environment variable handling on Vercel
- Basic logging/monitoring patterns for small apps

### Product / UX

- Better chat UI patterns (message grouping, copy button, "regenerate")
- UX to show "This answer is based on XYZ document"
- Simple toggle to show/hide sources/snippets

---

## 🧠 Using Cursor AI Effectively (Personal Notes)

### Use Cursor to

- Implement functions from clear comments/JSDoc
- Refactor duplicated UI into reusable components
- Generate boilerplate (README sections, types, simple utilities)

### Avoid

- Letting it change many files at once without review
- Blindly trusting queries that touch security (env vars, keys)

### Good prompt examples

- "Implement `scripts/index-doc.ts` according to this step-by-step description."
- "Refactor `page.tsx` into a `ChatWindow` component under `components/ChatUI`."
- "Improve the system prompt for strict context-only answers."

---

## ✅ Roadmap (v1 → v2)

- [x] Implement full indexing pipeline (`index-doc` script)
- [x] Implement RAG query helper & chat API
- [x] Build minimal chat UI with streaming
- [x] Add `APP_CONFIG` branding & logo support
- [x] Add simple password auth flag
- [ ] Polish mobile layout & basic styles
- [ ] Add a small `chat_logs` table and log each question (optional)
- [ ] Write a clean client-facing README template to ship with Premium

---

This repo is meant to be my reusable engine for "chat with your docs" projects. As I gain more Fiverr clients and learn what they ask for, I'll update this README and the boilerplate accordingly.
