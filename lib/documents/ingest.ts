import { chunkPages } from '../rag/chunking';
import { EMBEDDING_MODEL, embedTexts } from '../rag/embeddings';
import { getSupabaseAdmin } from '../supabase';
import { extractDocument } from './extract';
import { deleteDocument, findDocumentIdBySlug } from './repository';

const INSERT_BATCH_SIZE = 100;

export interface IngestInput {
  data: Uint8Array;
  fileName: string;
  title: string;
  /** Optional stable identifier, used to re-index the same document. */
  slug?: string | null;
  /** Replace an existing document with the same slug instead of failing. */
  replace?: boolean;
  /** Progress messages, e.g. for the CLI. */
  onProgress?: (message: string) => void;
}

export interface IngestResult {
  documentId: string;
  pages: number;
  chunks: number;
  replaced: boolean;
}

export class IngestError extends Error {}

/** Extracts, chunks, embeds and stores a document. Used by the CLI and the admin upload. */
export async function ingestDocument(input: IngestInput): Promise<IngestResult> {
  const log = input.onProgress ?? (() => {});
  const supabase = getSupabaseAdmin();
  const slug = input.slug?.trim() || null;
  const title = input.title.trim();
  if (!title) throw new IngestError('A title is required.');

  // Resolve slug conflicts before doing any expensive work.
  let existingId: string | null = null;
  if (slug) {
    existingId = await findDocumentIdBySlug(slug);
    if (existingId && !input.replace) {
      throw new IngestError(`A document with slug "${slug}" already exists. Use replace to re-index it.`);
    }
  }

  log(`Reading ${input.fileName}...`);
  const extracted = await extractDocument(input.data, input.fileName);
  const chunks = chunkPages(extracted.pages);
  if (chunks.length === 0) {
    throw new IngestError('No text found. Scanned PDFs need OCR before they can be indexed.');
  }
  log(`${extracted.pageCount} page(s), ${chunks.length} chunks`);

  log(`Creating embeddings with ${EMBEDDING_MODEL}...`);
  const embeddings = await embedTexts(chunks.map((chunk) => chunk.content));

  if (existingId) {
    await deleteDocument(existingId);
    log(`Removed the previous version of "${slug}"`);
  }

  const { data: document, error: documentError } = await supabase
    .from('documents')
    .insert({
      title,
      slug,
      meta: {
        fileName: input.fileName,
        pages: extracted.pageCount,
        chunkCount: chunks.length,
        embeddingModel: process.env.MOCK_MODE === 'true' ? 'mock' : EMBEDDING_MODEL,
        sourceTitle: extracted.title ?? null,
        sourceAuthor: extracted.author ?? null,
      },
    })
    .select('id')
    .single();
  if (documentError) throw new Error(`Failed to save document: ${documentError.message}`);

  const rows = chunks.map((chunk, index) => ({
    document_id: document.id,
    chunk_index: index,
    page_number: chunk.pageNumber,
    content: chunk.content,
    embedding: embeddings[index],
  }));

  for (let start = 0; start < rows.length; start += INSERT_BATCH_SIZE) {
    const { error } = await supabase.from('document_chunks').insert(rows.slice(start, start + INSERT_BATCH_SIZE));
    if (error) {
      // Don't leave a half-indexed document behind.
      await supabase.from('documents').delete().eq('id', document.id);
      throw new Error(`Failed to save chunks: ${error.message}`);
    }
  }

  return { documentId: document.id, pages: extracted.pageCount, chunks: chunks.length, replaced: existingId !== null };
}
