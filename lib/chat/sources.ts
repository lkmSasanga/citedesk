import type { RetrievedChunk } from '../rag/query';

/**
 * A citable source: all retrieved chunks from the same document page, numbered
 * in order of relevance. The same numbers are used in the prompt context and in
 * the citation list shown under each answer.
 */
export interface Source {
  /** 1-based citation number, e.g. 1 for `[1]`. */
  index: number;
  documentId: string;
  documentTitle: string;
  pageNumber: number | null;
  /** Combined text of the chunks, sent to the model. */
  content: string;
  /** Short excerpt shown to the user. */
  snippet: string;
}

/** Key under which source details travel in `source-document` UI message parts. */
export const SOURCE_METADATA_KEY = 'pdfChatbot';

export interface SourceMetadata {
  index: number;
  documentTitle: string;
  pageNumber: number | null;
  snippet: string;
}

const SNIPPET_LENGTH = 220;

export function makeSnippet(text: string, length = SNIPPET_LENGTH): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= length) return flat;
  const cut = flat.lastIndexOf(' ', length);
  return `${flat.slice(0, cut > length * 0.6 ? cut : length)}…`;
}

/** Groups chunks (already sorted by relevance) into numbered sources by document page. */
export function buildSources(chunks: RetrievedChunk[]): Source[] {
  const byKey = new Map<string, Source>();

  for (const chunk of chunks) {
    const key = `${chunk.documentId}:${chunk.pageNumber ?? '-'}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.content += `\n\n${chunk.content}`;
    } else {
      byKey.set(key, {
        index: byKey.size + 1,
        documentId: chunk.documentId,
        documentTitle: chunk.documentTitle,
        pageNumber: chunk.pageNumber,
        content: chunk.content,
        snippet: makeSnippet(chunk.content),
      });
    }
  }

  return [...byKey.values()];
}

export function formatSourceLabel(source: { documentTitle: string; pageNumber: number | null }): string {
  return source.pageNumber ? `${source.documentTitle}, p. ${source.pageNumber}` : source.documentTitle;
}

/** Formats sources into the context block injected into the system prompt. */
export function buildContext(sources: Source[]): string {
  if (sources.length === 0) {
    return 'No relevant context was found in the documents.';
  }
  return sources
    .map((source) => `[${source.index}] ${formatSourceLabel(source)}\n${source.content}`)
    .join('\n\n---\n\n');
}

/** Citation numbers used in an answer, in order of first appearance, e.g. "see [2][1]" → [2, 1]. */
export function getCitedIndexes(text: string): number[] {
  const seen = new Set<number>();
  for (const match of text.matchAll(/\[(\d{1,2})\]/g)) {
    seen.add(Number(match[1]));
  }
  return [...seen];
}

/** Turns `[1]` citation markers that have a source into links to `#<prefix>-1`. */
export function linkCitations(text: string, prefix: string, citations: ReadonlySet<number>): string {
  return text.replace(/\[(\d{1,2})\](?![(:[])/g, (match, n: string) =>
    citations.has(Number(n)) ? `[\\[${n}\\]](#${prefix}-${n})` : match
  );
}
