# Contributing

Thanks for your interest in improving PDF Chatbot! Bug reports, ideas and pull requests are all welcome.

## Getting started

1. Fork the repository and clone your fork.
2. Install dependencies with `npm install` (Node.js 20.12+, see `.nvmrc`).
3. Copy `.env.example` to `.env.local`. Set `MOCK_MODE=true` to work on the UI without API keys, and `ADMIN_PASSWORD` to open the dashboard at `/admin`.
4. Run `npm run dev` and open <http://localhost:3000>.

## Making changes

- Create a branch from `main`, e.g. `feat/source-citations` or `fix/chunk-overlap`.
- Keep pull requests focused on one change.
- Add or update tests in `tests/` for logic changes. Changes to `supabase/schema.sql` are tested against a real Postgres with pgvector (PGlite) in `tests/schema.test.ts`, and must keep working when re-run on an existing database.
- Update the README or `.env.example` when you add configuration.
- Run `npm run check` (lint, typecheck and tests) and `npm run build` before opening a PR.

## Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org):

```
feat: add page numbers to retrieved chunks
fix: keep trailing text when chunking short documents
docs: explain embedding on Webflow
```

## Code style

- TypeScript with `strict` mode. Avoid `any`.
- Server-only code (secrets, Supabase, OpenAI) stays in `lib/` and route handlers, never in `'use client'` components.
- Prefer small, pure functions that are easy to test.
- Use Tailwind utility classes for styling.

## Reporting bugs

Open an issue with steps to reproduce, what you expected and what happened. Include your Node.js version and any relevant logs, but **never paste API keys**.

Security issues should be reported privately; see [SECURITY.md](SECURITY.md).

## Code of conduct

By participating you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
