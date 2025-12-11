import OpenAI from 'openai';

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

