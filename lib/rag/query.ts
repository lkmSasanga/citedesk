import { createEmbedding } from './embeddings';
import { getSupabaseAdmin } from '../supabase';

export interface RetrievedChunk {
  id: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
  similarity: number;
}

interface MatchRow {
  id: string;
  document_id: string;
  document_title: string;
  chunk_index: number;
  page_number: number | null;
  content: string;
  similarity: number;
}

export interface RetrievalOptions {
  /** Maximum number of chunks to return. */
  limit: number;
  /** Minimum cosine similarity (0–1). */
  threshold: number;
}

/**
 * Finds the chunks most similar to `question` using the `match_document_chunks`
 * Postgres function defined in `supabase/schema.sql`.
 */
export async function getRelevantChunks(
  question: string,
  { limit, threshold }: RetrievalOptions
): Promise<RetrievedChunk[]> {
  const queryEmbedding = await createEmbedding(question);

  const { data, error } = await getSupabaseAdmin().rpc('match_document_chunks', {
    query_embedding: queryEmbedding,
    match_threshold: threshold,
    match_count: limit,
  });

  if (error) {
    throw new Error(
      `Vector search failed: ${error.message}. Did you run the latest supabase/schema.sql?`
    );
  }

  return ((data ?? []) as MatchRow[]).map((row) => ({
    id: row.id,
    documentId: row.document_id,
    documentTitle: row.document_title,
    chunkIndex: row.chunk_index,
    pageNumber: row.page_number,
    content: row.content,
    similarity: row.similarity,
  }));
}
