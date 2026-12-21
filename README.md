# PDF Chatbot

**An open-source, self-hosted support chatbot that answers from your own documents.**

Upload your PDFs, handbooks or FAQs, and add a chat widget to any website with one line of HTML. Every answer cites the page it came from, and the dashboard shows you the questions your documents couldn't answer, so you know exactly what to write next.

Think of it as a self-hosted alternative to hosted "chat with your docs" services: your data stays in your own Supabase project, and you pay only for your own OpenAI usage.

[![CI](https://github.com/lkmSasanga/pdf-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/lkmSasanga/pdf-chatbot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

![Demo: a visitor opens the chat widget on a website, asks a question and gets an answer that cites the handbook page it came from](docs/screenshots/demo.gif)

## Features

- **Cited answers.** Every answer links to the document and page it came from, with the exact passage one click away. The assistant says so when the documents don't cover a question.
- **One-line website embed.** `<script src=".../widget.js">` adds a floating chat button to any site: WordPress, Webflow, Shopify or plain HTML. Only sites you allow can embed it.
- **Admin dashboard.** Upload and delete documents in the browser, see usage at a glance, and copy your embed snippet.
- **"No match" insights.** Questions your documents couldn't answer are flagged, so you can see the gaps in your content.
- **Built for public traffic.** Per-visitor rate limiting that works across serverless instances, message length limits, an optional visitor password, and Row Level Security on every table.
- **PDF, Markdown and text files.** Indexed page by page, from the dashboard or the CLI.
- **Mock mode.** Try the whole UI locally without any API keys.
- **Easy to brand.** App name, assistant name, welcome copy and widget color are all configurable.

## Screenshots

All screenshots use the bundled sample document, [`examples/sample-handbook.pdf`](examples/sample-handbook.pdf).

**Cited answers.** Each answer links to the page it came from; expand a source to see the exact passage.

![Chat answer with a page-numbered citation](docs/screenshots/chat.png)

**Admin dashboard.** Upload documents, watch usage, spot unanswered questions and copy the embed snippet.

![Admin dashboard with documents, question log and embed snippet](docs/screenshots/admin.png)

**Embedded on any website** with one `<script>` tag.

![Chat widget open on a sample website](docs/screenshots/widget.png)

<details>
<summary><b>Mobile and dark mode</b></summary>
<br>
<img src="docs/screenshots/mobile-dark.png" alt="Chat on a phone in dark mode" width="320">
</details>

## How it works

```
  upload (dashboard or CLI)                         visitor asks a question
            │                                                 │
            ▼                                                 ▼
  PDF → pages → chunks → embeddings ──▶ Supabase pgvector ◀── embed question, vector search
                                                              │
                                                              ▼
                                         top chunks + page numbers → OpenAI → streamed, cited answer
                                                              │
                                                              ▼
                                                 question logged (matched / no match)
```

1. Documents are split into chunks **per page**, embedded with `text-embedding-3-small`, and stored in Supabase with their page numbers.
2. For each question, `/api/chat` finds the most similar chunks with the `match_document_chunks` SQL function, groups them into numbered sources, and asks the model to cite them as `[1]`, `[2]`.
3. The answer streams to the browser with its sources attached, and the exchange is logged for the dashboard.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, TypeScript) |
| AI | [Vercel AI SDK 6](https://ai-sdk.dev), OpenAI chat and embeddings |
| Database | [Supabase](https://supabase.com) Postgres with [pgvector](https://github.com/pgvector/pgvector) |
| PDF parsing | [pdf-parse](https://www.npmjs.com/package/pdf-parse) |
| UI | React 19, Tailwind CSS 4, react-markdown |
| Tests | Node's test runner, with [PGlite](https://pglite.dev) for the SQL schema |

## Quick start

### Prerequisites

- Node.js 20.12 or newer (22 recommended, see `.nvmrc`)
- An [OpenAI API key](https://platform.openai.com/api-keys)
- A free [Supabase](https://supabase.com) project

### 1. Install

```bash
git clone https://github.com/lkmSasanga/pdf-chatbot.git
cd pdf-chatbot
npm install
cp .env.example .env.local
```

**Just want to look around?** Set `MOCK_MODE=true` in `.env.local`, run `npm run dev` and open <http://localhost:3000>. No keys needed.

### 2. Set up Supabase

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it. Re-running it later is safe, and upgrades older databases.
3. From **Project Settings**, copy the **Project URL** and a **secret key** (`sb_secret_...`) into `.env.local`.

### 3. Configure

```env
OPENAI_API_KEY=sk-...
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
ADMIN_PASSWORD=choose-a-long-password
```

### 4. Add a document

```bash
npm run dev
```

Open <http://localhost:3000/admin>, sign in with your `ADMIN_PASSWORD` and upload a file. To try it straight away, use the included [`examples/sample-handbook.pdf`](examples/sample-handbook.pdf), a fictional company handbook.

Then open <http://localhost:3000> and ask *"How many days a month can I work from a coworking space?"*

<details>
<summary>Prefer the command line?</summary>

```bash
npm run index-doc -- --path examples/sample-handbook.pdf --title "Acme Handbook" --slug acme-handbook
```

| Option | Description |
| --- | --- |
| `--path` | Path to a `.pdf`, `.txt` or `.md` file (required) |
| `--title` | Title shown in citations (required) |
| `--slug` | Unique ID, needed to re-index a document later |
| `--replace` | Replace an existing document with the same slug |

The CLI has no upload size limit, which makes it the way to index large files. Put private files in `documents/`, which is git-ignored.

</details>

> Scanned PDFs without a text layer need OCR before they can be indexed.

## Add the chat to your website

Copy the snippet from the dashboard, or write it yourself:

```html
<script src="https://your-deployment.vercel.app/widget.js" data-color="#16a34a" defer></script>
```

Then allow your site to embed it:

```env
ALLOWED_EMBED_ORIGINS=https://www.example.com,https://example.com
```

| Attribute | Default | Description |
| --- | --- | --- |
| `data-color` | `#16a34a` | Launcher button color |
| `data-position` | `right` | `right` or `left` |
| `data-title` | `Chat with us` | Button label and tooltip |
| `data-open` | `false` | Open the chat when the page loads |

The chat loads only when a visitor first opens it, so it doesn't slow down your site. You can also control it from JavaScript with `window.PdfChatbot.open()`, `.close()` and `.toggle()`. Preview everything at `/embed-demo`.

If you'd rather place the chat inline, embed `/chat-widget` in an `<iframe>` directly.

## Configuration

All settings are environment variables. See [`.env.example`](.env.example) for the full list.

| Variable | Default | Description |
| --- | --- | --- |
| `OPENAI_API_KEY` | | Required unless `MOCK_MODE=true` |
| `SUPABASE_URL` | | Supabase project URL |
| `SUPABASE_SECRET_KEY` | | Supabase secret key, server-only |
| `ADMIN_PASSWORD` | | Enables the dashboard at `/admin` |
| `AUTH_PASSWORD` | | When set, visitors need this password to chat |
| `ALLOWED_EMBED_ORIGINS` | | Sites allowed to embed the widget |
| `CHAT_MODEL` | `gpt-4o-mini` | OpenAI chat model |
| `RAG_TOP_K` | `5` | Chunks retrieved per question |
| `RAG_MATCH_THRESHOLD` | `0.3` | Minimum similarity (0–1) for a chunk to count as a match |
| `RATE_LIMIT_MAX` | `20` | Messages per visitor per window (`0` disables) |
| `RATE_LIMIT_WINDOW_SECONDS` | `600` | Rate limit window |
| `LOG_CHATS` | `true` | Store questions and answers for the dashboard |
| `MAX_UPLOAD_MB` | `4` | Dashboard upload limit (Vercel caps request bodies at about 4.5 MB) |
| `MOCK_MODE` | `false` | Run without OpenAI or Supabase |
| `NEXT_PUBLIC_APP_NAME` | `Docs AI Chat` | App name |
| `NEXT_PUBLIC_ASSISTANT_NAME` | `Maya` | Assistant name |
| `NEXT_PUBLIC_WELCOME_HEADLINE` | `How can we help?` | Empty-state headline |
| `NEXT_PUBLIC_WELCOME_SUBTEXT` | | Empty-state supporting text |

`NEXT_PUBLIC_*` values are baked in at build time, so rebuild after changing them. To change the example prompts, brand color or system prompt, edit [`lib/config.ts`](lib/config.ts).

## Deploying to Vercel

1. Push the repository to GitHub and [import it in Vercel](https://vercel.com/new).
2. Add your environment variables in **Project Settings → Environment Variables**.
3. Deploy, then open `/admin` on your deployment to upload documents.

Any platform that runs Next.js on Node.js works the same way.

## Privacy

- Uploaded documents are sent to OpenAI to create embeddings, and the relevant passages are sent with each question. Only index documents you're allowed to share with OpenAI.
- With `LOG_CHATS=true` (the default), questions and answers are stored in your Supabase project. Tell your visitors, for example in your privacy policy, or set `LOG_CHATS=false`.
- Rate limiting stores a hash of each visitor's IP address, never the address itself.

## Project structure

```
app/
  admin/                 Admin dashboard
  api/chat/              Chat endpoint: retrieval, citations, logging, rate limiting
  api/admin/documents/   Upload, list and delete documents
  api/auth/              Password sign-in / sign-out
  chat-widget/           Chat page loaded inside the embed iframe
  embed-demo/            Sample website showing the widget
components/
  ChatUI/                Chat window, messages, Markdown and sources
  admin/                 Upload form and dashboard actions
lib/
  documents/             Text extraction, ingestion, database queries
  rag/                   Chunking, embeddings, vector search
  chat/                  Citations and message helpers
  auth.ts                Visitor and admin passwords
  rate-limit.ts          Postgres-backed rate limiting
  config.ts              Branding and settings
public/widget.js         Embed script (plain JavaScript, no build step)
scripts/index-doc.ts     CLI indexer
supabase/schema.sql      Tables, indexes, RLS and SQL functions
tests/                   Unit tests and SQL schema tests
```

## Development

```bash
npm run dev         # start the dev server
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm test            # unit tests + schema tests
npm run check       # all of the above
npm run build       # production build
```

## Roadmap

- Click a citation to open the PDF at that page
- Answer feedback (thumbs up / down) in the dashboard
- Import web pages and sitemaps
- Multiple bots per deployment, each with its own documents
- Pluggable model providers

Ideas and pull requests are welcome.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md). For security issues, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © [Malindu Sasanga](https://www.malindusasanga.com)
