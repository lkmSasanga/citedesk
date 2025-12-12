-- Enable the pgvector extension for vector similarity search
create extension if not exists vector;

-- Documents table: stores metadata about indexed documents
create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  created_at timestamptz default now(),
  meta jsonb
);

-- Document chunks table: stores text chunks with embeddings
create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  chunk_index int not null,
  content text not null,
  embedding vector(1536), -- OpenAI text-embedding-3-small dimension
  created_at timestamptz default now()
);

-- Index for vector similarity search using IVFFlat
-- This index speeds up cosine similarity queries
create index on document_chunks using ivfflat (embedding vector_cosine_ops)
with (lists = 100);

-- Index for efficient document chunk lookups
create index on document_chunks(document_id, chunk_index);

-- RPC function for vector similarity search (recommended for better performance)
create or replace function match_document_chunks(
  query_embedding vector(1536),
  match_threshold float default 0.5,
  match_count int default 5
)
returns table (
  id uuid,
  document_id uuid,
  chunk_index int,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    document_chunks.id,
    document_chunks.document_id,
    document_chunks.chunk_index,
    document_chunks.content,
    1 - (document_chunks.embedding <=> query_embedding) as similarity
  from document_chunks
  where document_chunks.embedding is not null
    and 1 - (document_chunks.embedding <=> query_embedding) > match_threshold
  order by document_chunks.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Optional: Chat logs table for analytics (can be added later)
-- create table chat_logs (
--   id uuid primary key default gen_random_uuid(),
--   session_id text,
--   question text not null,
--   answer text,
--   created_at timestamptz default now()
-- );

