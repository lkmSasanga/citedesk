import OpenAI from 'openai';

/** OpenAI embedding model. Its dimension must match `vector(1536)` in the schema. */
export const EMBEDDING_MODEL = 'text-embedding-3-small';
export const EMBEDDING_DIMENSION = 1536;

/** Inputs per embeddings request (OpenAI allows up to 2048). */
const BATCH_SIZE = 100;

let client: OpenAI | null = null;

function isMockMode(): boolean {
  return process.env.MOCK_MODE === 'true';
}

function getOpenAIClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }
    client = new OpenAI({ apiKey });
  }
  return client;
}

/**
 * Deterministic fake embedding used in MOCK_MODE, so indexing and retrieval can
 * be exercised without an OpenAI key. Identical text gives identical vectors.
 */
export function createMockEmbedding(text: string): number[] {
  const vector = new Array<number>(EMBEDDING_DIMENSION);
  let seed = 2166136261;

  for (let i = 0; i < text.length; i++) {
    seed ^= text.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }

  for (let i = 0; i < EMBEDDING_DIMENSION; i++) {
    seed ^= i + 1;
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    vector[i] = (seed / 0xffffffff) * 2 - 1;
  }

  return vector;
}

/** Embeds a single text. */
export async function createEmbedding(text: string): Promise<number[]> {
  const [embedding] = await embedTexts([text]);
  return embedding;
}

/** Embeds many texts, batching requests and preserving input order. */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  if (isMockMode()) {
    return texts.map(createMockEmbedding);
  }

  const openai = getOpenAIClient();
  const results: number[][] = [];

  for (let start = 0; start < texts.length; start += BATCH_SIZE) {
    const batch = texts.slice(start, start + BATCH_SIZE);
    try {
      const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: batch,
        // Explicit floats keep OpenAI-compatible servers working too.
        encoding_format: 'float',
      });
      const ordered = [...response.data].sort((a, b) => a.index - b.index);
      results.push(...ordered.map((item) => item.embedding));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to create embeddings: ${reason}`);
    }
  }

  return results;
}
