# Integration Versions & Latest Documentation

This document tracks the versions and latest documentation for all integrations used in this project.

## 📦 Current Package Versions

### Core Framework
- **Next.js**: Latest (16.x)
- **React**: Latest (19.x)
- **TypeScript**: Latest (5.x)

### AI & ML
- **Vercel AI SDK** (`ai`): Latest (5.x)
  - Documentation: https://sdk.vercel.ai/docs
  - Import: `import { useChat } from 'ai/react'` ✅
  - Import: `import { streamText } from 'ai'` ✅
  
- **OpenAI SDK** (`@ai-sdk/openai`): Latest (2.x)
  - Documentation: https://sdk.vercel.ai/providers/ai-sdk-providers/openai
  - Import: `import { openai } from '@ai-sdk/openai'` ✅
  - Usage: `openai('gpt-4o-mini')` ✅

- **OpenAI Node SDK** (`openai`): Latest (6.x)
  - Documentation: https://github.com/openai/openai-node
  - Used for: Embeddings API
  - Import: `import OpenAI from 'openai'` ✅

### Database & Storage
- **Supabase JS Client** (`@supabase/supabase-js`): Latest (2.x)
  - Documentation: https://supabase.com/docs/reference/javascript/introduction
  - Import: `import { createClient } from '@supabase/supabase-js'` ✅
  - Latest API Keys: Uses `publishable` and `secret` keys (not legacy `anon`/`service_role`) ✅

### PDF Processing
- **pdf-parse**: Latest (2.x)
  - Documentation: https://www.npmjs.com/package/pdf-parse
  - Used for: PDF text extraction

## ✅ Verified Integration Patterns

### 1. Vercel AI SDK (v5)

**Client-side (React):**
```typescript
import { useChat } from 'ai/react';

const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
  api: '/api/chat',
});
```
✅ Correct pattern for v5

**Server-side (API Route):**
```typescript
import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await streamText({
  model: openai('gpt-4o-mini'),
  messages: chatMessages,
});
return result.toDataStreamResponse();
```
✅ Correct pattern for v5

### 2. Supabase (Latest)

**Server-side (Admin Client):**
```typescript
import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!, // New: secret key (not service_role)
  {
    auth: { persistSession: false },
  }
);
```
✅ Using latest publishable/secret keys (not legacy anon/service_role)

**Client-side (if needed):**
```typescript
export const supabaseClient = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_PUBLISHABLE_KEY!, // New: publishable key (not anon)
  {
    auth: { persistSession: false },
  }
);
```
✅ Using latest publishable/secret keys

### 3. OpenAI Embeddings

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const response = await openai.embeddings.create({
  model: 'text-embedding-3-small',
  input: text,
});
```
✅ Using latest OpenAI SDK v6

### 4. Next.js App Router

**API Route:**
```typescript
// app/api/chat/route.ts
export async function POST(req: Request) {
  // Handler code
}
```
✅ Correct App Router pattern

**Server Components:**
```typescript
// app/page.tsx
export default async function Home() {
  // Server component code
}
```
✅ Correct App Router pattern

## 🔄 Update Commands

To update all packages to latest:

```bash
npm install ai@latest @ai-sdk/openai@latest @supabase/supabase-js@latest next@latest react@latest react-dom@latest
```

Or update all packages:

```bash
npm update
```

## 📚 Documentation Links

- **Vercel AI SDK**: https://sdk.vercel.ai/docs
- **Supabase JS**: https://supabase.com/docs/reference/javascript/introduction
- **OpenAI Node SDK**: https://github.com/openai/openai-node
- **Next.js**: https://nextjs.org/docs
- **React**: https://react.dev

## ✅ Verification Checklist

- [x] Vercel AI SDK v5 patterns verified
- [x] Supabase latest API keys (publishable/secret) implemented
- [x] OpenAI SDK v6 patterns verified
- [x] Next.js App Router patterns verified
- [x] All imports match latest documentation
- [x] No deprecated patterns in use

## 🚨 Breaking Changes to Watch

### Vercel AI SDK
- v5 uses `ai/react` for React hooks (not `@ai-sdk/react`)
- v5 uses `streamText` from `ai` (not separate package)

### Supabase
- New API keys: `publishable` and `secret` (replacing `anon` and `service_role`)
- Legacy keys still work but show warnings

### OpenAI
- SDK v6 uses new client structure
- Embeddings API unchanged

## 📝 Last Updated

Updated: December 2024
All patterns verified against latest documentation.

