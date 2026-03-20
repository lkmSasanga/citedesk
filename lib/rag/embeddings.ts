import OpenAI from 'openai';

const EMBEDDING_DIMENSION = 1536;

function isMockModeEnabled(): boolean {
  return process.env.MOCK_MODE === 'true';
}

/**
 * Deterministic mock embedding for local testing without OpenAI.
 * Produces a stable 1536-dim vector from input text.
 */
function createMockEmbedding(text: string): number[] {
  const vector = new Array<number>(EMBEDDING_DIMENSION);
  let seed = 2166136261;

  for (let i = 0; i < text.length; i++) {
    seed ^= text.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
    seed >>>= 0;
  }

  for (let i = 0; i < EMBEDDING_DIMENSION; i++) {
    seed ^= i + 1;
    seed = Math.imul(seed, 1103515245) + 12345;
    seed >>>= 0;
    vector[i] = (seed / 0xffffffff) * 2 - 1;
  }

  return vector;
}

/**
 * Creates an OpenAI client instance.
 * Uses the API key from environment variables.
 */
function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is not set');
  }
  return new OpenAI({ apiKey });
}

/**
 * Creates embeddings for a single text using OpenAI's text-embedding-3-small model.
 * 
 * @param text - The text to embed
 * @returns Promise resolving to the embedding vector (1536 dimensions)
 */
export async function createEmbedding(text: string): Promise<number[]> {
  if (isMockModeEnabled()) {
    return createMockEmbedding(text);
  }

  const openai = getOpenAIClient();
  
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    throw new Error(
      `Failed to create embedding: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Creates embeddings for multiple texts in batch.
 * More efficient than calling createEmbedding multiple times.
 * 
 * @param texts - Array of texts to embed
 * @returns Promise resolving to an array of embedding vectors
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  if (isMockModeEnabled()) {
    return texts.map((text) => createMockEmbedding(text));
  }

  const openai = getOpenAIClient();

  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts,
    });

    // Sort by index to maintain order (OpenAI may return in different order)
    const sortedData = response.data.sort((a, b) => a.index - b.index);
    return sortedData.map(item => item.embedding);
  } catch (error) {
    throw new Error(
      `Failed to create embeddings: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

