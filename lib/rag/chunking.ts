/**
 * Chunking utilities for splitting text into manageable pieces for RAG.
 * 
 * Strategy:
 * - Split on paragraphs first
 * - Merge into 800-1200 character chunks
 * - Add 100-200 character overlap between chunks
 */

const DEFAULT_CHUNK_SIZE = 1000; // Target chunk size in characters
const DEFAULT_CHUNK_OVERLAP = 150; // Overlap between chunks in characters
const MIN_CHUNK_SIZE = 200; // Minimum chunk size to avoid tiny fragments

export interface ChunkingOptions {
  chunkSize?: number;
  chunkOverlap?: number;
  minChunkSize?: number;
}

/**
 * Splits text into chunks with overlap for better context preservation.
 * 
 * @param text - The text to chunk
 * @param options - Chunking configuration options
 * @returns Array of text chunks
 */
export function splitTextIntoChunks(
  text: string,
  options: ChunkingOptions = {}
): string[] {
  const chunkSize = options.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const chunkOverlap = options.chunkOverlap ?? DEFAULT_CHUNK_OVERLAP;
  const minChunkSize = options.minChunkSize ?? MIN_CHUNK_SIZE;

  // First, split by paragraphs (double newlines)
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  const chunks: string[] = [];
  let currentChunk = '';

  for (const paragraph of paragraphs) {
    const trimmedParagraph = paragraph.trim();

    // If adding this paragraph would exceed chunk size, finalize current chunk
    if (currentChunk.length > 0 && 
        currentChunk.length + trimmedParagraph.length + 1 > chunkSize) {
      chunks.push(currentChunk.trim());
      
      // Start new chunk with overlap from previous chunk
      const overlapText = getOverlapText(currentChunk, chunkOverlap);
      currentChunk = overlapText + '\n\n' + trimmedParagraph;
    } else {
      // Add paragraph to current chunk
      if (currentChunk.length > 0) {
        currentChunk += '\n\n' + trimmedParagraph;
      } else {
        currentChunk = trimmedParagraph;
      }
    }

    // If a single paragraph is larger than chunk size, split it further
    if (currentChunk.length > chunkSize) {
      const largeChunks = splitLargeText(currentChunk, chunkSize, chunkOverlap, minChunkSize);
      // Remove the last chunk as it will be the start of the next iteration
      const lastChunk = largeChunks.pop();
      chunks.push(...largeChunks);
      currentChunk = lastChunk || '';
    }
  }

  // Add the last chunk if it exists and meets minimum size
  if (currentChunk.trim().length >= minChunkSize) {
    chunks.push(currentChunk.trim());
  }

  return chunks.filter(chunk => chunk.length >= minChunkSize);
}

/**
 * Extracts overlap text from the end of a chunk.
 * 
 * @param text - The text to extract overlap from
 * @param overlapSize - Number of characters to extract
 * @returns Overlap text (last N characters, trying to break at word boundaries)
 */
function getOverlapText(text: string, overlapSize: number): string {
  if (text.length <= overlapSize) {
    return text;
  }

  // Try to break at a word boundary
  const startIndex = Math.max(0, text.length - overlapSize);
  const substring = text.substring(startIndex);
  
  // Find the first word boundary (space or newline)
  const firstBoundary = substring.search(/\s/);
  if (firstBoundary > 0 && firstBoundary < overlapSize / 2) {
    return substring.substring(firstBoundary + 1);
  }

  return substring;
}

/**
 * Splits large text that doesn't have natural paragraph breaks.
 * 
 * @param text - The text to split
 * @param chunkSize - Target chunk size
 * @param chunkOverlap - Overlap size
 * @param minChunkSize - Minimum chunk size
 * @returns Array of chunks
 */
function splitLargeText(
  text: string,
  chunkSize: number,
  chunkOverlap: number,
  minChunkSize: number
): string[] {
  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = Math.min(startIndex + chunkSize, text.length);

    // Try to break at sentence boundary (period, exclamation, question mark)
    if (endIndex < text.length) {
      const sentenceEnd = text.substring(startIndex, endIndex).lastIndexOf(/[.!?]\s/.source);
      if (sentenceEnd > chunkSize * 0.5) {
        endIndex = startIndex + sentenceEnd + 1;
      } else {
        // Fall back to word boundary
        const wordEnd = text.substring(startIndex, endIndex).lastIndexOf(/\s/.source);
        if (wordEnd > chunkSize * 0.5) {
          endIndex = startIndex + wordEnd + 1;
        }
      }
    }

    const chunk = text.substring(startIndex, endIndex).trim();
    if (chunk.length >= minChunkSize) {
      chunks.push(chunk);
    }

    // Move start index back by overlap amount
    startIndex = Math.max(startIndex + 1, endIndex - chunkOverlap);
    
    // Prevent infinite loop
    if (startIndex >= endIndex) {
      startIndex = endIndex;
    }
  }

  return chunks;
}

