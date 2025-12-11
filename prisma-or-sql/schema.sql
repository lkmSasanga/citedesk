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

-- Optional: Chat logs table for analytics (can be added later)
-- create table chat_logs (
--   id uuid primary key default gen_random_uuid(),
--   session_id text,
--   question text not null,
--   answer text,
--   created_at timestamptz default now()
-- );

