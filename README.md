# Docs AI Chatbot Boilerplate

Reusable boilerplate for a **“chat with your docs”** AI chatbot.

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
  - Deploy to **Vercel** (my account or the client’s)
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
  - Welcome message
  - Logo URL
- **Single-dataset per deployment** (simple and Fiverr-friendly)
- Optional **simple password protection** (for Premium package)
- Ready to be reused as:
  - Hosted demo link
  - Embedded iframe in websites
  - Deployed on client’s own Vercel project

---

## 🏗️ Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **AI SDK:** Vercel AI SDK (`ai`)
- **Models:** OpenAI (GPT-4o / gpt-4.1-mini / similar)
- **Vector DB:** Supabase (Postgres + `pgvector`)
- **Storage:** Supabase tables: `documents`, `document_chunks`
- **Parsing:** Node PDF library (e.g. `pdf-parse`)
- **Styling:** Tailwind CSS (or similar utility-first CSS)

---

## 🧱 Architecture Overview

**High-level flow**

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

**Important modules**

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

## 🗄️ Database Schema (Supabase / Postgres)

```sql
create extension if not exists vector;

create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  created_at timestamptz default now()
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

(Extra tables like chat_logs can be added later.)

⚙️ Environment Variables

/.env.example:
# OpenAI
OPENAI_API_KEY=

# App config (some also exposed as NEXT_PUBLIC_*)
NEXT_PUBLIC_APP_NAME="Docs AI Chat"
CHAT_MODEL=gpt-4o-mini
RAG_TOP_K=5

# Supabase
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_ANON_KEY=

# Simple password auth (optional)
AUTH_PASSWORD=


Copy to .env.local for local dev and configure the same values in Vercel for deployment.

🚀 Getting Started (Local)

Install dependencies

npm install


Set environment variables

cp .env.example .env.local
# Fill in OpenAI + Supabase values


Run dev server

npm run dev


Open http://localhost:3000.

(Initially the app may not answer anything until at least one document is indexed.)

📄 Indexing Documents (RAG Setup)

This is what I’ll run per client.

1. Place file(s)

Put client documents into a local folder (e.g. docs/):

docs/
  client-hr-policy.pdf

2. Run indexing script
npm run index-doc -- --path=docs/client-hr-policy.pdf --title="Client HR Policy"


The script should:

Parse PDF → text

Chunk text

Create embeddings

Insert into documents and document_chunks

TODO: implement scripts/index-doc.ts and set up the npm run index-doc command.

💬 Chat API (RAG + OpenAI)

app/api/chat/route.ts:

Accepts messages from useChat (Vercel AI SDK)

For the latest user message:

Embeds question

Fetches top-K chunks from document_chunks via vector search

Builds system + user prompt with context

Streams answer back using streamText / toDataStreamResponse()

System prompt should clearly say:

“Answer only using provided context. If not available, say you don’t know.”

TODO: implement and tune prompt / chunk count (RAG_TOP_K).

🖥️ Chat UI

app/page.tsx + components/ChatUI/* should:

Use useChat from Vercel AI SDK

Show:

Header with logo + app name from APP_CONFIG

Conversation history with roles (user/assistant)

Streaming response indicator

Message input box

Optional:

Show a short welcomeMessage before first user message

Footer text like “Answers based on your uploaded document(s).”

🎨 Branding & Configuration

All client-specific branding should live in lib/config.ts:

export const APP_CONFIG = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'Docs AI Chat',
  primaryColor: '#2563eb',
  logoUrl: '/logo-default.png',
  welcomeMessage: 'Hi! Ask me anything about this document.',
  authRequired: false, // true for Premium
};


For each new client, I only need to:

Update APP_CONFIG values

Drop logo into public/

Set .env values (OpenAI, Supabase, etc.)

Re-run indexing script for their docs

Deploy to Vercel

🔐 Simple Auth (Premium)

Goal: very light protection (no full auth system).

If APP_CONFIG.authRequired === false:

Show chat directly

If true:

Check browser cookie for AUTH_PASSWORD

If missing/wrong, show password form first

Store a short-lived cookie on success

TODO: implement lib/auth.ts and integrate into app/page.tsx.

📦 Per-Client Workflow (Fiverr Orders)

For a new Fiverr order:

Duplicate this template repo → new project

Create .env.local for that client

Place client docs into docs/

Run index-doc script

Adjust APP_CONFIG (name, colors, welcome message, logo)

Deploy to:

My Vercel (Basic / Standard)

Client’s Vercel (Premium)

Test:

3–5 correct questions

1–2 out-of-scope questions

Deliver:

URL (and embed snippet for Standard/Premium)

Short usage notes

For Premium: basic README notes for the client

📚 Study & Improvement Backlog

Things I should read / iterate on while using this boilerplate.

RAG / AI

 RAG best practices:

chunk size & overlap

handling long docs

reducing hallucinations

 OpenAI embedding models (text-embedding-3-small vs others)

 Prompt engineering for:

Strictly context-only answers

citing snippets or page references (future improvement)

Vercel AI SDK

 useChat hook options (abort, max tokens, etc.)

 streamText and response streaming patterns

 Error handling and UI feedback for slow / failed requests

Supabase / pgvector

 Tuning IVFFlat index parameters

 Efficient similarity search queries

 Security basics (service role vs anon key usage)

Next.js & DX

 App Router patterns for APIs & server components

 Environment variable handling on Vercel

 Basic logging/monitoring patterns for small apps

Product / UX

 Better chat UI patterns (message grouping, copy button, “regenerate”)

 UX to show “This answer is based on XYZ document”

 Simple toggle to show/hide sources/snippets


 🧠 Using Cursor AI Effectively (Personal Notes)

Use Cursor to:

Implement functions from clear comments/JSDoc

Refactor duplicated UI into reusable components

Generate boilerplate (README sections, types, simple utilities)

Avoid:

Letting it change many files at once without review

Blindly trusting queries that touch security (env vars, keys)

Good prompt examples for myself:

“Implement scripts/index-doc.ts according to this step-by-step description.”

“Refactor page.tsx into a ChatWindow component under components/ChatUI.”

“Improve the system prompt for strict context-only answers.”

✅ Roadmap (v1 → v2)

 Implement full indexing pipeline (index-doc script)

 Implement RAG query helper & chat API

 Build minimal chat UI with streaming

 Add APP_CONFIG branding & logo support

 Add simple password auth flag

 Polish mobile layout & basic styles

 Add a small chat_logs table and log each question (optional)

 Write a clean client-facing README template to ship with Premium

This repo is meant to be my reusable engine for “chat with your docs” projects.
As I gain more Fiverr clients and learn what they ask for, I’ll update this README and the boilerplate accordingly.


You can tweak naming/wording, but this should give you a solid **project plan + personal study checklist** all in one place.
::contentReference[oaicite:0]{index=0}


