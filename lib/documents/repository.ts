import { getSupabaseAdmin } from '../supabase';

/** Data access for documents and chat logs. Server-only. */

export interface DocumentSummary {
  id: string;
  title: string;
  slug: string | null;
  fileName: string | null;
  pages: number | null;
  chunkCount: number | null;
  createdAt: string;
}

export interface ChatLogEntry {
  id: string;
  question: string;
  answer: string | null;
  matchedChunks: number;
  topSimilarity: number | null;
  source: string;
  createdAt: string;
}

interface DocumentRow {
  id: string;
  title: string;
  slug: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
}

interface ChatLogRow {
  id: string;
  question: string;
  answer: string | null;
  matched_chunks: number;
  top_similarity: number | null;
  source: string;
  created_at: string;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

export async function listDocuments(): Promise<DocumentSummary[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('documents')
    .select('id, title, slug, meta, created_at')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Could not load documents: ${error.message}`);

  return (data as DocumentRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    fileName: typeof row.meta?.fileName === 'string' ? row.meta.fileName : null,
    pages: numberOrNull(row.meta?.pages),
    chunkCount: numberOrNull(row.meta?.chunkCount),
    createdAt: row.created_at,
  }));
}

export async function deleteDocument(id: string): Promise<void> {
  const { error } = await getSupabaseAdmin().from('documents').delete().eq('id', id);
  if (error) throw new Error(`Could not delete document: ${error.message}`);
}

export async function findDocumentIdBySlug(slug: string): Promise<string | null> {
  const { data, error } = await getSupabaseAdmin()
    .from('documents')
    .select('id')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw new Error(`Could not look up document: ${error.message}`);
  return data?.id ?? null;
}

export interface NewChatLog {
  question: string;
  answer: string | null;
  matchedChunks: number;
  topSimilarity: number | null;
  source: 'web' | 'widget';
}

export async function insertChatLog(log: NewChatLog): Promise<void> {
  const { error } = await getSupabaseAdmin().from('chat_logs').insert({
    question: log.question,
    answer: log.answer,
    matched_chunks: log.matchedChunks,
    top_similarity: log.topSimilarity,
    source: log.source,
  });
  if (error) throw new Error(`Could not save chat log: ${error.message}`);
}

export async function listChatLogs(options: { unansweredOnly?: boolean; limit?: number } = {}): Promise<ChatLogEntry[]> {
  let query = getSupabaseAdmin()
    .from('chat_logs')
    .select('id, question, answer, matched_chunks, top_similarity, source, created_at')
    .order('created_at', { ascending: false })
    .limit(options.limit ?? 100);
  if (options.unansweredOnly) {
    query = query.eq('matched_chunks', 0);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Could not load chat logs: ${error.message}`);

  return (data as ChatLogRow[]).map((row) => ({
    id: row.id,
    question: row.question,
    answer: row.answer,
    matchedChunks: row.matched_chunks,
    topSimilarity: row.top_similarity,
    source: row.source,
    createdAt: row.created_at,
  }));
}

export interface UsageStats {
  documents: number;
  questions7d: number;
  unanswered7d: number;
}

export async function getUsageStats(): Promise<UsageStats> {
  const supabase = getSupabaseAdmin();
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [documents, questions, unanswered] = await Promise.all([
    supabase.from('documents').select('id', { count: 'exact', head: true }),
    supabase.from('chat_logs').select('id', { count: 'exact', head: true }).gte('created_at', since),
    supabase
      .from('chat_logs')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since)
      .eq('matched_chunks', 0),
  ]);

  const failed = [documents, questions, unanswered].find((result) => result.error);
  if (failed?.error) throw new Error(`Could not load stats: ${failed.error.message}`);

  return {
    documents: documents.count ?? 0,
    questions7d: questions.count ?? 0,
    unanswered7d: unanswered.count ?? 0,
  };
}
