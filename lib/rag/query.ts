import { createEmbedding } from './embeddings';
import { supabaseAdmin } from '../supabase';

/**
 * Retrieves the most relevant document chunks for a given question using vector similarity search.
 * 
 * @param question - The user's question to find relevant context for
 * @param limit - Maximum number of chunks to return (default: 5, from RAG_TOP_K env var)
 * @returns Promise resolving to an array of chunk content strings
 */
export async function getRelevantChunks(
  question: string,
  limit?: number
): Promise<string[]> {
  try {
    const topK = limit ?? parseInt(process.env.RAG_TOP_K || '5', 10);
    
    // Create embedding for the question
    const questionEmbedding = await createEmbedding(question);

    // Use Supabase RPC function for vector similarity search
    // First, try the RPC function (recommended approach)
    const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc('match_document_chunks', {
      query_embedding: questionEmbedding,
      match_threshold: 0.5,
      match_count: topK,
    });

    if (!rpcError && rpcData) {
      return rpcData.map((chunk: { content: string }) => chunk.content);
    }

    // Fallback: Use manual similarity calculation if RPC function doesn't exist
    // This requires fetching chunks and calculating similarity client-side
    return await getRelevantChunksManual(questionEmbedding, topK);
  } catch (error) {
    throw new Error(
      `Failed to get relevant chunks: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Manual fallback: fetch chunks and calculate similarity client-side.
 * This works when the RPC function isn't set up, but is less efficient for large datasets.
 * 
 * @param questionEmbedding - The embedding vector for the question
 * @param limit - Maximum number of chunks to return
 * @returns Promise resolving to an array of chunk content strings
 */
async function getRelevantChunksManual(
  questionEmbedding: number[],
  limit: number
): Promise<string[]> {
  // Fetch chunks with embeddings
  // Note: For production, you should create an RPC function in Supabase for better performance
  const { data, error } = await supabaseAdmin
    .from('document_chunks')
    .select('content, embedding')
    .not('embedding', 'is', null)
    .limit(500); // Limit to prevent memory issues

  if (error || !data || data.length === 0) {
    throw new Error(`Failed to fetch chunks: ${error?.message || 'No chunks found'}`);
  }

  // Calculate cosine similarity for each chunk
  const chunksWithSimilarity = data.map((chunk: { content: string; embedding: number[] }) => {
    const similarity = cosineSimilarity(questionEmbedding, chunk.embedding);
    return { content: chunk.content, similarity };
  });

  // Sort by similarity (highest first) and take top N
  chunksWithSimilarity.sort((a, b) => b.similarity - a.similarity);
  
  return chunksWithSimilarity
    .slice(0, limit)
    .map(chunk => chunk.content);
}

/**
 * Calculates cosine similarity between two vectors.
 * 
 * @param vecA - First vector
 * @param vecB - Second vector
 * @returns Cosine similarity score (0-1, higher = more similar)
 */
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) {
    return 0;
  }

  return dotProduct / denominator;
}

