import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type UIMessage,
} from 'ai';
import { openai } from '@ai-sdk/openai';
import { after } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { getMessageText } from '@/lib/chat/message-text';
import { buildContext, buildSources, SOURCE_METADATA_KEY, type Source } from '@/lib/chat/sources';
import { APP_CONFIG, CHAT_CONFIG, FEATURE_FLAGS } from '@/lib/config';
import { insertChatLog } from '@/lib/documents/repository';
import { jsonError } from '@/lib/http';
import { createMockChatUIMessageResponse } from '@/lib/mock-chat-ui';
import { checkRateLimit, getClientIp, rateLimitKey } from '@/lib/rate-limit';
import { getRelevantChunks, type RetrievedChunk } from '@/lib/rag/query';

export const runtime = 'nodejs';
export const maxDuration = 30;

const ROLES = new Set(['user', 'assistant']);

function isUIMessage(value: unknown): value is UIMessage {
  if (typeof value !== 'object' || value === null) return false;
  const message = value as Partial<UIMessage>;
  return (
    typeof message.id === 'string' &&
    typeof message.role === 'string' &&
    ROLES.has(message.role) &&
    Array.isArray(message.parts)
  );
}

/**
 * POST /api/chat
 *
 * Receives the conversation from `useChat`, retrieves relevant document chunks
 * for the latest question and streams back a cited answer grounded in them.
 */
export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return jsonError(401, 'Unauthorized', 'Please sign in to use the chat.');
  }

  let body: { messages?: unknown; source?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, 'Invalid request', 'Request body must be valid JSON.');
  }

  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || !messages.every(isUIMessage)) {
    return jsonError(400, 'Invalid request', 'Expected a non-empty "messages" array.');
  }

  const latest = messages[messages.length - 1];
  if (latest.role !== 'user') {
    return jsonError(400, 'Invalid request', 'The last message must be from the user.');
  }

  const question = getMessageText(latest).trim();
  if (!question) {
    return jsonError(400, 'Invalid request', 'Message text is required.');
  }
  if (question.length > CHAT_CONFIG.maxQuestionLength) {
    return jsonError(
      413,
      'Message too long',
      `Please keep messages under ${CHAT_CONFIG.maxQuestionLength} characters.`
    );
  }

  if (FEATURE_FLAGS.mockMode) {
    return createMockChatUIMessageResponse(messages, question, APP_CONFIG.assistantName);
  }

  if (!process.env.OPENAI_API_KEY) {
    return jsonError(
      500,
      'Server misconfigured',
      'OPENAI_API_KEY is not set. Add it to your environment or enable MOCK_MODE.'
    );
  }

  const allowed = await checkRateLimit(
    rateLimitKey('chat', getClientIp(req.headers)),
    CHAT_CONFIG.rateLimit
  );
  if (!allowed) {
    return jsonError(429, 'Too many requests', 'You are sending messages too quickly. Please wait a few minutes.');
  }

  let chunks: RetrievedChunk[] = [];
  try {
    chunks = await getRelevantChunks(question, {
      limit: CHAT_CONFIG.ragTopK,
      threshold: CHAT_CONFIG.matchThreshold,
    });
  } catch (error) {
    // Answer without context rather than failing; the prompt tells the model to say so.
    console.error('[api/chat] Retrieval failed:', error);
  }

  const sources = buildSources(chunks);
  const logChat = createChatLogger({
    question,
    matchedChunks: chunks.length,
    topSimilarity: chunks[0]?.similarity ?? null,
    source: body.source === 'widget' ? 'widget' : 'web',
  });

  const modelMessages = await convertToModelMessages(messages.slice(-CHAT_CONFIG.maxHistoryMessages));

  const stream = createUIMessageStream({
    originalMessages: messages,
    execute: ({ writer }) => {
      writer.write({ type: 'start' });
      for (const part of toSourceParts(sources)) {
        writer.write(part);
      }

      const result = streamText({
        // Chat Completions API: also works with OpenAI-compatible servers via OPENAI_BASE_URL.
        model: openai.chat(CHAT_CONFIG.model),
        system: CHAT_CONFIG.systemPrompt.replace('{context}', buildContext(sources)),
        messages: modelMessages,
        temperature: CHAT_CONFIG.temperature,
        onFinish: ({ text }) => logChat(text),
        onAbort: () => logChat(null),
        onError: () => logChat(null),
      });

      writer.merge(result.toUIMessageStream({ sendStart: false }));
    },
    onError: (error) => {
      console.error('[api/chat] Generation failed:', error);
      return 'Sorry, something went wrong while generating the answer. Please try again.';
    },
  });

  return createUIMessageStreamResponse({ stream });
}

function toSourceParts(sources: Source[]) {
  return sources.map((source) => ({
    type: 'source-document' as const,
    sourceId: String(source.index),
    mediaType: 'text/plain',
    title: source.documentTitle,
    providerMetadata: {
      [SOURCE_METADATA_KEY]: {
        index: source.index,
        documentTitle: source.documentTitle,
        pageNumber: source.pageNumber,
        snippet: source.snippet,
      },
    },
  }));
}

/**
 * Returns a function that stores the exchange once the answer is complete.
 * `after()` keeps the serverless function alive until the write has finished.
 */
function createChatLogger(entry: {
  question: string;
  matchedChunks: number;
  topSimilarity: number | null;
  source: 'web' | 'widget';
}): (answer: string | null) => void {
  if (!CHAT_CONFIG.logChats) {
    return () => {};
  }

  let resolveDone: () => void = () => {};
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });
  // Never keep the function alive for more than a few seconds waiting on a log.
  after(Promise.race([done, new Promise<void>((resolve) => setTimeout(resolve, 10_000))]));

  let logged = false;
  return (answer) => {
    if (logged) return;
    logged = true;
    insertChatLog({ ...entry, answer })
      .catch((error: unknown) => console.error('[api/chat] Could not save chat log:', error))
      .finally(resolveDone);
  };
}
