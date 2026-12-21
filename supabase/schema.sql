-- =============================================================================
-- PDF Chatbot — Supabase schema
--
-- Run this in the Supabase SQL editor (Dashboard > SQL Editor > New query).
-- It is idempotent: running it again is safe, and it upgrades databases
-- created with earlier versions of this file.
-- =============================================================================

-- pgvector provides the `vector` type and similarity operators.
create extension if not exists vector with schema extensions;

-- -----------------------------------------------------------------------------
-- Documents and chunks
-- -----------------------------------------------------------------------------

-- One row per indexed document.
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  meta jsonb,
  created_at timestamptz not null default now()
);

-- Text chunks and their embeddings.
create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  chunk_index int not null,
  page_number int,
  content text not null,
  embedding extensions.vector(1536), -- text-embedding-3-small
  created_at timestamptz not null default now(),
  unique (document_id, chunk_index)
);

-- Upgrade path for databases created before page numbers existed.
alter table public.document_chunks add column if not exists page_number int;

-- HNSW gives good recall without tuning and works on an empty table.
create index if not exists document_chunks_embedding_idx
  on public.document_chunks
  using hnsw (embedding extensions.vector_cosine_ops);

-- -----------------------------------------------------------------------------
-- Chat logs — what visitors ask, and whether the documents could answer it
-- -----------------------------------------------------------------------------

create table if not exists public.chat_logs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text,
  matched_chunks int not null default 0, -- 0 = nothing relevant was found
  top_similarity float,
  source text not null default 'web',    -- 'web' (full page) or 'widget'
  created_at timestamptz not null default now()
);

create index if not exists chat_logs_created_at_idx on public.chat_logs (created_at desc);

-- -----------------------------------------------------------------------------
-- Rate limiting — fixed window counters keyed by a hashed client identifier
-- -----------------------------------------------------------------------------

create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  count int not null default 0
);

-- -----------------------------------------------------------------------------
-- Security
--
-- Row Level Security is enabled with no policies, so the public (publishable /
-- anon) key cannot read or write these tables. The app only accesses them
-- server-side with the secret key, which bypasses RLS.
-- -----------------------------------------------------------------------------

alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.chat_logs enable row level security;
alter table public.rate_limits enable row level security;

-- -----------------------------------------------------------------------------
-- Functions
-- -----------------------------------------------------------------------------

-- The return type changed in v1.1, so drop the old signature first.
drop function if exists public.match_document_chunks(extensions.vector, float, int);

-- Vector search: the chunks most similar to a query embedding, with their document.
create function public.match_document_chunks(
  query_embedding extensions.vector(1536),
  match_threshold float default 0.3,
  match_count int default 5
)
returns table (
  id uuid,
  document_id uuid,
  document_title text,
  chunk_index int,
  page_number int,
  content text,
  similarity float
)
language sql
stable
set search_path = public, extensions
as $$
  select
    c.id,
    c.document_id,
    d.title as document_title,
    c.chunk_index,
    c.page_number,
    c.content,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.document_chunks c
  join public.documents d on d.id = c.document_id
  where c.embedding is not null
    and 1 - (c.embedding <=> query_embedding) > match_threshold
  order by c.embedding <=> query_embedding
  limit match_count;
$$;

-- Atomically counts a request and returns true if it is within the limit.
create or replace function public.check_rate_limit(
  p_key text,
  p_limit int,
  p_window_seconds int
)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  v_count int;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, now(), 1)
  on conflict (key) do update set
    count = case
      when r.window_start < now() - make_interval(secs => p_window_seconds) then 1
      else r.count + 1
    end,
    window_start = case
      when r.window_start < now() - make_interval(secs => p_window_seconds) then now()
      else r.window_start
    end
  returning r.count into v_count;

  -- Occasionally clear out counters that are long expired.
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_count <= p_limit;
end;
$$;

revoke execute on function public.match_document_chunks(extensions.vector, float, int)
  from public, anon, authenticated;
revoke execute on function public.check_rate_limit(text, int, int)
  from public, anon, authenticated;
