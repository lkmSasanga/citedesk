import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, describe, it } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';

/**
 * Runs supabase/schema.sql against an in-memory Postgres with pgvector, set up
 * like a Supabase project (an `extensions` schema and the anon/authenticated roles).
 */

const schema = readFileSync('supabase/schema.sql', 'utf8');
const v1Schema = `
  create extension if not exists vector with schema extensions;
  create table public.documents (id uuid primary key default gen_random_uuid(), title text not null, slug text unique, meta jsonb, created_at timestamptz not null default now());
  create table public.document_chunks (id uuid primary key default gen_random_uuid(), document_id uuid not null references public.documents (id) on delete cascade, chunk_index int not null, content text not null, embedding extensions.vector(1536), created_at timestamptz not null default now(), unique (document_id, chunk_index));
  create function public.match_document_chunks(query_embedding extensions.vector(1536), match_threshold float default 0.3, match_count int default 5)
  returns table (id uuid, document_id uuid, chunk_index int, content text, similarity float)
  language sql stable set search_path = public, extensions
  as $$ select c.id, c.document_id, c.chunk_index, c.content, 1 - (c.embedding <=> query_embedding) from public.document_chunks c $$;
`;

/** A 1536-dim vector pointing mostly along axis `i`. */
const vec = (i: number) => `[${Array.from({ length: 1536 }, (_, k) => (k === i ? 1 : 0.01)).join(',')}]`;

async function createDatabase(): Promise<PGlite> {
  const db = new PGlite({ extensions: { vector } });
  await db.exec('create schema extensions; create role anon; create role authenticated;');
  return db;
}

describe('supabase/schema.sql', () => {
  let db: PGlite;

  before(async () => {
    db = await createDatabase();
    await db.exec(schema);
    await db.exec(schema); // must be idempotent
    await db.exec('set search_path = public, extensions;');
  });

  it('upgrades a database created with the v1.0 schema', async () => {
    const old = await createDatabase();
    await old.exec(v1Schema);
    await old.exec(schema);
    const columns = await old.query<{ column_name: string }>(
      `select column_name from information_schema.columns where table_name = 'document_chunks' and column_name = 'page_number'`
    );
    assert.equal(columns.rows.length, 1);
    await old.close();
  });

  it('enables row level security on every table', async () => {
    const result = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `select relname, relrowsecurity from pg_class where relname in ('documents', 'document_chunks', 'chat_logs', 'rate_limits')`
    );
    assert.equal(result.rows.length, 4);
    assert.ok(result.rows.every((row) => row.relrowsecurity));
  });

  it('finds the most similar chunks with their document and page', async () => {
    const doc = await db.query<{ id: string }>(`insert into documents (title) values ('Handbook') returning id`);
    const id = doc.rows[0].id;
    await db.query(
      `insert into document_chunks (document_id, chunk_index, page_number, content, embedding)
       values ($1, 0, 3, 'leave policy', $2), ($1, 1, 5, 'equipment', $3)`,
      [id, vec(0), vec(1)]
    );

    const result = await db.query<{ document_title: string; page_number: number; content: string }>(
      `select document_title, page_number, content from match_document_chunks($1::extensions.vector, 0.3, 5)`,
      [vec(0)]
    );
    assert.deepEqual(result.rows, [{ document_title: 'Handbook', page_number: 3, content: 'leave policy' }]);
  });

  it('deletes chunks together with their document', async () => {
    await db.exec(`delete from documents`);
    const result = await db.query<{ n: number }>(`select count(*)::int as n from document_chunks`);
    assert.equal(result.rows[0].n, 0);
  });

  it('rate limits per key within a window', async () => {
    const check = async (key: string) =>
      (await db.query<{ ok: boolean }>(`select check_rate_limit($1, 3, 60) as ok`, [key])).rows[0].ok;

    assert.deepEqual([await check('a'), await check('a'), await check('a'), await check('a')], [true, true, true, false]);
    assert.equal(await check('b'), true);

    await db.exec(`update rate_limits set window_start = now() - interval '2 minutes' where key = 'a'`);
    assert.equal(await check('a'), true);
  });
});
