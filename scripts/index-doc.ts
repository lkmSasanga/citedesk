/**
 * Indexes a document into Supabase from the command line.
 * (You can also upload documents from the admin dashboard at /admin.)
 *
 * Usage:
 *   npm run index-doc -- --path ./documents/handbook.pdf --title "Employee Handbook"
 *   npm run index-doc -- --path ./documents/handbook.pdf --title "Employee Handbook" --slug handbook --replace
 *
 * Options:
 *   --path     Path to a .pdf, .txt or .md file (required)
 *   --title    Human-readable title, shown in citations (required)
 *   --slug     Unique identifier, lets you re-index the same document later
 *   --replace  If a document with this slug exists, replace it
 */

import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { IngestError, ingestDocument } from '../lib/documents/ingest';
import { isSupportedFile, SUPPORTED_EXTENSIONS } from '../lib/documents/extract';

const USAGE =
  'Usage: npm run index-doc -- --path <file> --title "Document title" [--slug <slug>] [--replace]';

/** Loads .env.local then .env, like Next.js does. Existing variables win. */
function loadEnv(): void {
  for (const file of ['.env.local', '.env']) {
    if (existsSync(file)) {
      process.loadEnvFile(file);
    }
  }
}

function fail(message: string): never {
  console.error(`❌ ${message}`);
  process.exit(1);
}

function readOptions() {
  const { values } = parseArgs({
    options: {
      path: { type: 'string' },
      title: { type: 'string' },
      slug: { type: 'string' },
      replace: { type: 'boolean', default: false },
    },
    strict: true,
  });

  if (!values.path) fail(`--path is required.\n${USAGE}`);
  if (!values.title) fail(`--title is required.\n${USAGE}`);
  if (values.replace && !values.slug) fail('--replace requires --slug.');

  return { path: values.path, title: values.title, slug: values.slug ?? null, replace: values.replace ?? false };
}

function checkEnv(mockMode: boolean): void {
  const missing: string[] = [];
  if (!mockMode && !process.env.OPENAI_API_KEY) missing.push('OPENAI_API_KEY');
  if (!process.env.SUPABASE_URL) missing.push('SUPABASE_URL');
  if (!process.env.SUPABASE_SECRET_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    missing.push('SUPABASE_SECRET_KEY');
  }
  if (missing.length > 0) {
    fail(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
  }
}

async function main(): Promise<void> {
  loadEnv();
  const options = readOptions();
  const mockMode = process.env.MOCK_MODE === 'true';
  checkEnv(mockMode);

  const filePath = resolve(process.cwd(), options.path);
  if (!existsSync(filePath)) fail(`File not found: ${filePath}`);
  if (!isSupportedFile(filePath)) fail(`Unsupported file type. Use ${SUPPORTED_EXTENSIONS.join(', ')}.`);
  if (mockMode) {
    console.log('🧪 MOCK_MODE is on: using fake embeddings (retrieval quality will be meaningless).');
  }

  const result = await ingestDocument({
    data: readFileSync(filePath),
    fileName: basename(filePath),
    title: options.title,
    slug: options.slug,
    replace: options.replace,
    onProgress: (message) => console.log(`   ${message}`),
  });

  console.log(
    `\n🎉 ${result.replaced ? 'Re-indexed' : 'Indexed'} "${options.title}" ` +
      `(${result.pages} pages, ${result.chunks} chunks, id ${result.documentId})`
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(error instanceof IngestError ? `❌ ${message}` : `❌ Indexing failed: ${message}`);
  process.exit(1);
});
