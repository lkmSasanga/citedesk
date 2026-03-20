import { streamText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { getRelevantChunks } from '@/lib/rag/query';
import { CHAT_CONFIG, FEATURE_FLAGS } from '@/lib/config';

export const maxDuration = 30; // Vercel timeout limit

/**
 * POST /api/chat
 * 
 * Chat endpoint that uses RAG to answer questions based on indexed documents.
 * Uses Vercel AI SDK for streaming responses.
 */
export async function POST(req: Request) {
  const isMockMode = FEATURE_FLAGS.mockMode;

  // Check for OpenAI API key early
  if (!isMockMode && !process.env.OPENAI_API_KEY) {
    return new Response(
      JSON.stringify({ 
        error: 'OpenAI API key is not configured',
        message: 'Please add OPENAI_API_KEY to your .env.local file. See OPENAI_API_SETUP.md for instructions.'
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    const body = await req.json();
    const messages = body.messages || body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get the latest user message
    const latestMessage = messages[messages.length - 1];
    
    if (latestMessage.role !== 'user') {
      return new Response(
        JSON.stringify({ error: 'Last message must be from user' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Handle different message content formats
    let userQuestion: string;
    if (typeof latestMessage.content === 'string') {
      userQuestion = latestMessage.content;
    } else if (Array.isArray(latestMessage.parts)) {
      // UIMessage v5 format: message.parts
      userQuestion = latestMessage.parts
        .map((part: { type?: string; text?: string }) => {
          if (part?.type === 'text' && part.text) return part.text;
          return '';
        })
        .join('');
    } else if (Array.isArray(latestMessage.content)) {
      // Extract text from content array
      userQuestion = latestMessage.content
        .map((part: { type?: string; text?: string } | string) => {
          if (typeof part === 'string') return part;
          if (part?.text) return part.text;
          if (part?.type === 'text' && part.text) return part.text;
          return '';
        })
        .join('');
    } else if (latestMessage.text) {
      // Handle text property
      userQuestion = latestMessage.text;
    } else {
      userQuestion = '';
    }

    if (!userQuestion || userQuestion.trim() === '') {
      return new Response(
        JSON.stringify({ error: 'User message content is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Retrieve relevant chunks using RAG
    let relevantChunks: string[] = [];
    try {
      relevantChunks = await getRelevantChunks(userQuestion, CHAT_CONFIG.ragTopK);
    } catch (error) {
      console.error('Error retrieving relevant chunks:', error);
      // Continue with empty context if RAG fails
      relevantChunks = [];
    }

    // Build context from chunks
    const context = relevantChunks.length > 0
      ? relevantChunks.join('\n\n---\n\n')
      : 'No relevant context found in the documents.';

    // Build system prompt with context
    const systemPrompt = CHAT_CONFIG.systemPrompt.replace('{context}', context);

    if (isMockMode) {
      const previewChunks = relevantChunks.slice(0, 2);
      const mockedAnswer = [
        'MOCK MODE RESPONSE (no OpenAI call)',
        '',
        `Question: ${userQuestion}`,
        '',
        previewChunks.length > 0
          ? `Top matched context snippets:\n- ${previewChunks.join('\n- ')}`
          : 'No indexed context found yet. Try running the indexing command first.',
        '',
        'This response is for local testing only.',
      ].join('\n');

      return new Response(mockedAnswer, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    // Prepare messages for OpenAI
    // We'll use the system prompt and the conversation history
    const chatMessages = [
      {
        role: 'system' as const,
        content: systemPrompt,
      },
      ...messages.slice(0, -1), // All messages except the last one
      {
        role: 'user' as const,
        content: userQuestion,
      },
    ];

    // Stream the response using Vercel AI SDK
    const result = await streamText({
      model: openai(CHAT_CONFIG.model),
      messages: chatMessages,
      temperature: 0.7,
    });

    // Return streaming response
    // DefaultChatTransport can handle toTextStreamResponse
    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Error in chat API:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
}

