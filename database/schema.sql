-- Supabase / Postgres + pgvector schema for the Mohamed AI RAG store.
-- Run once in the Supabase SQL editor (or: psql -f database/schema.sql).
-- vector(1536) matches text-embedding-3-small. If you switch EMBEDDING_MODEL to a model
-- with a different dimension, change vector(1536) in BOTH places and re-run `npm run rag:ingest`.

create extension if not exists vector;

create table if not exists public.kb_chunks (
  id          text primary key,           -- "<doc-id>#<n>"
  doc_id      text not null,
  title       text not null,
  source      text not null,
  heading     text not null,
  content     text not null,
  embedding   vector(1536) not null,
  updated_at  timestamptz not null default now()
);

create index if not exists kb_chunks_embedding_idx
  on public.kb_chunks using hnsw (embedding vector_cosine_ops);

-- Only the server (service-role key) accesses this table.
alter table public.kb_chunks enable row level security;

create or replace function public.match_kb_chunks(query_embedding vector(1536), match_count int default 5)
returns table (id text, doc_id text, title text, source text, heading text, content text, similarity float)
language sql stable
as $$
  select c.id, c.doc_id, c.title, c.source, c.heading, c.content,
         1 - (c.embedding <=> query_embedding) as similarity
  from public.kb_chunks c
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
