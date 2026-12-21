/**
 * Canned streaming reply for MOCK_MODE. Uses the same UI message stream format as
 * the real chat route, including a sample citation, so the client behaves exactly
 * as in production — without calling OpenAI or Supabase.
 */
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
  type UIMessage,
} from 'ai';
import { SOURCE_METADATA_KEY } from './chat/sources';

const CHUNK_SIZE = 48;

export function buildMockReply(question: string, assistantName: string): string {
  return [
    `**${assistantName}** · local preview (MOCK_MODE)`,
    '',
    `You asked: *“${question}”*`,
    '',
    'No OpenAI or Supabase calls are made in this mode, but streaming, formatting and citations behave like production [1].',
    '',
    'To get real answers:',
    '',
    '1. Set `MOCK_MODE=false` and add your OpenAI and Supabase keys',
    '2. Upload a document at `/admin` (or run `npm run index-doc`)',
    '3. Ask again',
  ].join('\n');
}

export function createMockChatUIMessageResponse(
  originalMessages: UIMessage[],
  question: string,
  assistantName: string
): Response {
  const fullText = buildMockReply(question, assistantName);

  const stream = createUIMessageStream({
    originalMessages,
    execute: ({ writer }) => {
      const textId = generateId();
      writer.write({ type: 'start' });
      writer.write({
        type: 'source-document',
        sourceId: '1',
        mediaType: 'text/plain',
        title: 'Sample document',
        providerMetadata: {
          [SOURCE_METADATA_KEY]: {
            index: 1,
            documentTitle: 'Sample document',
            pageNumber: 1,
            snippet: 'In real mode, this shows the passage from your document that the answer is based on.',
          },
        },
      });
      writer.write({ type: 'text-start', id: textId });
      for (let i = 0; i < fullText.length; i += CHUNK_SIZE) {
        writer.write({ type: 'text-delta', id: textId, delta: fullText.slice(i, i + CHUNK_SIZE) });
      }
      writer.write({ type: 'text-end', id: textId });
      writer.write({ type: 'finish' });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
