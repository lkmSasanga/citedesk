# PDF Chatbot Project Analysis

## 📋 Project Overview

**Goal**: Build a reusable "AI chat with your docs" boilerplate that can be:
- Cloned per buyer/client
- Configured with 1-5 documents
- Branded quickly (logo, colors, texts)
- Deployed to Vercel (Basic/Standard/Premium)

## ✅ Current Project State

### Already Complete:
- ✅ Next.js 16 with App Router initialized
- ✅ TypeScript configured
- ✅ Tailwind CSS v4 set up
- ✅ Core dependencies installed:
  - `@supabase/supabase-js` (v2.87.1)
  - `ai` (Vercel AI SDK v5.0.111)
  - `openai` (v6.10.0)
  - `pdf-parse` (v2.4.5)

### Missing Components:
- ❌ Environment configuration (.env.example)
- ❌ Project structure (lib/, components/, scripts/)
- ❌ Supabase schema & connection
- ❌ PDF parsing utilities
- ❌ RAG implementation (chunking, embeddings, querying)
- ❌ Chat API endpoint
- ❌ Chat UI components
- ❌ Configuration system
- ❌ Simple auth system
- ❌ Indexing script
- ❌ Updated README

## 🏗️ Required Project Structure

```
pdf-chatbot/
├── app/
│   ├── layout.tsx              ✅ Exists (needs updates)
│   ├── page.tsx                ✅ Exists (needs replacement)
│   ├── api/
│   │   └── chat/
│   │       └── route.ts       ❌ To be created
│   └── globals.css             ✅ Exists
├── components/
│   ├── ChatUI/
│   │   ├── ChatWindow.tsx      ❌ To be created
│   │   ├── MessageList.tsx     ❌ To be created
│   │   └── MessageInput.tsx    ❌ To be created
│   └── ui/                     ❌ To be created (buttons, cards)
├── lib/
│   ├── config.ts               ❌ To be created (branding + flags)
│   ├── rag/
│   │   ├── embeddings.ts       ❌ To be created
│   │   ├── chunking.ts         ❌ To be created
│   │   └── query.ts            ❌ To be created
│   ├── pdf/
│   │   └── parsePdf.ts         ❌ To be created
│   ├── supabase.ts             ❌ To be created
│   └── auth.ts                 ❌ To be created
├── scripts/
│   └── index-doc.ts            ❌ To be created (CLI script)
├── prisma-or-sql/
│   └── schema.sql              ❌ To be created (Supabase schema)
├── public/
│   └── logo-default.png        ❌ To be created/added
├── .env.example                ❌ To be created
└── README.md                   ✅ Exists (needs rewrite)
```

## 📊 Data Model (Supabase)

### Required Tables:

1. **documents**
   - `id` (uuid, pk)
   - `title` (text)
   - `slug` (text, unique, optional)
   - `created_at` (timestamptz)
   - `meta` (jsonb, optional)

2. **document_chunks**
   - `id` (uuid, pk)
   - `document_id` (uuid, fk → documents)
   - `chunk_index` (int)
   - `content` (text)
   - `embedding` (vector(1536))
   - `created_at` (timestamptz)
   - Indexes: IVFFlat on embedding, composite on (document_id, chunk_index)

3. **chat_logs** (optional for v1)
   - `id`, `session_id`, `question`, `answer`, `created_at`

## 🔧 Implementation Phases

### Phase 0: Environment & Setup ✅ (Partially Done)
- [x] Project created
- [x] Dependencies installed
- [ ] Create .env.example
- [ ] Set up Cursor rules/style guide

### Phase 1: Supabase Schema & Connection
- [ ] Create SQL schema file
- [ ] Implement lib/supabase.ts with admin client
- [ ] Test connection

### Phase 2: PDF → Chunks → Embeddings
- [ ] Implement lib/pdf/parsePdf.ts
- [ ] Implement lib/rag/chunking.ts (800-1200 char chunks, 100-200 overlap)
- [ ] Implement lib/rag/embeddings.ts (OpenAI text-embedding-3-small)
- [ ] Create scripts/index-doc.ts CLI tool

### Phase 3: RAG Query Helper
- [ ] Implement lib/rag/query.ts
- [ ] Function: getRelevantChunks(question, limit=5)
- [ ] Use Supabase vector similarity search

### Phase 4: Chat Endpoint
- [ ] Create app/api/chat/route.ts
- [ ] Use Vercel AI SDK streamText
- [ ] Integrate RAG query
- [ ] Return streaming response

### Phase 5: Chat UI
- [ ] Create components/ChatUI/ChatWindow.tsx
- [ ] Create components/ChatUI/MessageList.tsx
- [ ] Create components/ChatUI/MessageInput.tsx
- [ ] Use useChat hook from ai/react
- [ ] Apply branding from config

### Phase 6: Simple Auth
- [ ] Implement lib/auth.ts
- [ ] Password-based auth guard
- [ ] Cookie-based session
- [ ] Conditional rendering based on APP_CONFIG.authRequired

### Phase 7: Configuration System
- [ ] Create lib/config.ts
- [ ] Define APP_CONFIG structure
- [ ] Support branding (name, colors, logo, welcome message)
- [ ] Support feature flags (authRequired)

## 🔑 Key Technical Decisions

### Embeddings:
- Model: `text-embedding-3-small` (1536 dimensions)
- Provider: OpenAI

### Chat Model:
- Default: `gpt-4o-mini`
- Fallback options: `gpt-4o`, `gpt-3.5-turbo`

### Chunking Strategy:
- Split on paragraphs
- Merge into 800-1200 character chunks
- Overlap: 100-200 characters

### Vector Store:
- Supabase Postgres with pgvector extension
- IVFFlat index for cosine similarity
- Query: `embedding <-> :question_embedding` (cosine distance)

## 📝 Environment Variables Needed

```env
OPENAI_API_KEY=
NEXT_PUBLIC_APP_NAME="Docs AI Chat"
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_ANON_KEY=
RAG_TOP_K=5
CHAT_MODEL=gpt-4o-mini
AUTH_PASSWORD=
```

## 🎯 Reusability Strategy

**Critical**: Never hardcode client-specific values outside:
- `lib/config.ts` (branding)
- `.env` (API keys, runtime config)

**Per-client workflow:**
1. Clone template repo
2. Update APP_CONFIG + logo
3. Run index-doc.ts for their docs
4. Set env vars
5. Deploy to Vercel

## 📚 Documentation Requirements

### README.md should include:
- What it is (AI docs chatbot)
- Tech stack overview
- Local development setup
- How to index documents
- How to configure branding
- Vercel deployment guide
- Buyer/dev friendly language

## 🚀 Next Steps

1. Create .env.example with all required variables
2. Set up Supabase schema (SQL file)
3. Implement core lib utilities (supabase, pdf parsing, chunking)
4. Build RAG query system
5. Create chat API endpoint
6. Build chat UI components
7. Add configuration system
8. Implement simple auth
9. Create indexing script
10. Write comprehensive README

## 📌 Notes

- Use Vercel AI SDK v5 (already installed)
- OpenAI SDK v6 syntax (already installed)
- Edge runtime not required for v1
- Keep it simple - avoid over-engineering
- Focus on reusability and easy configuration
- Make it Fiverr-buyer friendly

