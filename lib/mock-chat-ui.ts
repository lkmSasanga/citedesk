/**
 * Mock chat responses for MOCK_MODE — uses the same UI message stream format as
 * `streamText().toUIMessageStreamResponse()` so `DefaultChatTransport` / useChat work.
 */
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
} from 'ai';
import type { UIMessage } from 'ai';

export function createMockChatUIMessageResponse(
  originalMessages: unknown[],
  userQuestion: string,
  assistantName: string
) {
  const fullText = [
    `**${assistantName}** · local preview (MOCK_MODE)`,
    '',
    `You said: “${userQuestion}”`,
    '',
    'No OpenAI or Supabase calls are made in this mode. The UI, streaming, and layout behave like production.',
    '',
    '**Next:** set `MOCK_MODE=false`, add `OPENAI_API_KEY`, fix Supabase env, run `npm run index-doc`, then chat for real RAG answers.',
  ].join('\n');

  const stream = createUIMessageStream({
    originalMessages: originalMessages as UIMessage[],
    execute: async ({ writer }) => {
      const textId = generateId();
      writer.write({ type: 'start' });
      writer.write({ type: 'text-start', id: textId });
      // Small chunks so the stream feels alive (optional)
      const chunkSize = 48;
      for (let i = 0; i < fullText.length; i += chunkSize) {
        writer.write({
          type: 'text-delta',
          id: textId,
          delta: fullText.slice(i, i + chunkSize),
        });
      }
      writer.write({ type: 'text-end', id: textId });
      writer.write({ type: 'finish', finishReason: 'stop' });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
