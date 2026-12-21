/**
 * Splits document text into overlapping chunks for embedding.
 *
 * Strategy:
 * 1. Normalise whitespace and split on blank lines (paragraphs).
 * 2. Break any paragraph longer than `chunkSize` at sentence or word boundaries.
 * 3. Greedily pack the pieces into chunks of up to roughly `chunkSize` characters,
 *    starting each new chunk with the tail of the previous one (`chunkOverlap`).
 * 4. Merge a too-small final chunk into the previous one so no text is lost.
 */

export interface ChunkingOptions {
  /** Target chunk size in characters. Default: 1000. */
  chunkSize?: number;
  /** Characters carried over from the previous chunk. Default: 150. */
  chunkOverlap?: number;
  /** Chunks shorter than this are merged into their neighbour. Default: 200. */
  minChunkSize?: number;
}

const DEFAULTS = {
  chunkSize: 1000,
  chunkOverlap: 150,
  minChunkSize: 200,
} as const;

/** Normalises line endings and collapses noisy whitespace from PDF extraction. */
export function normalizeText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitTextIntoChunks(text: string, options: ChunkingOptions = {}): string[] {
  const chunkSize = options.chunkSize ?? DEFAULTS.chunkSize;
  const chunkOverlap = options.chunkOverlap ?? DEFAULTS.chunkOverlap;
  const minChunkSize = options.minChunkSize ?? DEFAULTS.minChunkSize;

  if (chunkSize <= 0) throw new Error('chunkSize must be greater than 0');
  if (chunkOverlap < 0 || chunkOverlap >= chunkSize) {
    throw new Error('chunkOverlap must be between 0 and chunkSize');
  }

  const normalized = normalizeText(text);
  if (!normalized) {
    return [];
  }

  const pieces = normalized
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap((paragraph) => splitLongText(paragraph, chunkSize));

  const chunks: string[] = [];
  let current = '';

  for (const piece of pieces) {
    if (!current) {
      current = piece;
    } else if (current.length + 2 + piece.length <= chunkSize) {
      current = `${current}\n\n${piece}`;
    } else {
      chunks.push(current);
      const overlap = getOverlapText(current, chunkOverlap);
      current = overlap ? `${overlap}\n\n${piece}` : piece;
    }
  }

  if (current) {
    const last = chunks[chunks.length - 1];
    if (current.length < minChunkSize && last !== undefined) {
      chunks[chunks.length - 1] = `${last}\n\n${current}`;
    } else {
      chunks.push(current);
    }
  }

  return chunks;
}

/** Returns the last `size` characters of `text`, starting at a word boundary. */
export function getOverlapText(text: string, size: number): string {
  if (size <= 0) return '';
  if (text.length <= size) return text;

  const tail = text.slice(text.length - size);
  const boundary = tail.search(/\s/);
  if (boundary >= 0 && boundary < size / 2) {
    return tail.slice(boundary + 1).trim();
  }
  return tail.trim();
}

/**
 * Splits text longer than `maxLength` into pieces no longer than `maxLength`,
 * preferring sentence boundaries, then word boundaries, then a hard cut.
 */
export function splitLongText(text: string, maxLength: number): string[] {
  const pieces: string[] = [];
  let remaining = text.trim();

  while (remaining.length > maxLength) {
    const window = remaining.slice(0, maxLength);
    const cut =
      lastMatchEnd(window, /[.!?]["')\]]?\s/g, maxLength * 0.5) ??
      lastMatchEnd(window, /\s/g, maxLength * 0.5) ??
      maxLength;

    pieces.push(remaining.slice(0, cut).trim());
    remaining = remaining.slice(cut).trim();
  }

  if (remaining) {
    pieces.push(remaining);
  }
  return pieces;
}

/** End index of the last regex match in `text`, if it lies after `minIndex`. */
function lastMatchEnd(text: string, pattern: RegExp, minIndex: number): number | null {
  let result: number | null = null;
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length;
    if (end > minIndex) {
      result = end;
    }
  }
  return result;
}

export interface PageChunk {
  content: string;
  /** Page the chunk came from, used for citations. */
  pageNumber: number;
}

/**
 * Chunks each page separately so every chunk can be cited by page number.
 * Pages without text (e.g. images) are skipped.
 */
export function chunkPages(
  pages: ReadonlyArray<{ pageNumber: number; text: string }>,
  options: ChunkingOptions = {}
): PageChunk[] {
  return pages.flatMap((page) =>
    splitTextIntoChunks(page.text, options).map((content) => ({ content, pageNumber: page.pageNumber }))
  );
}
