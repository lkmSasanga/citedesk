/**
 * Application configuration: branding, chat behaviour and feature flags.
 *
 * Everything here can be overridden with environment variables, so a single
 * codebase can be deployed for many different document sets or brands.
 * Variables prefixed with `NEXT_PUBLIC_` are inlined into the client bundle.
 */

function readInt(
  value: string | undefined,
  fallback: number,
  { allowZero = false }: { allowZero?: boolean } = {}
): number {
  const parsed = Number.parseInt(value ?? '', 10);
  if (!Number.isFinite(parsed)) return fallback;
  return parsed > 0 || (allowZero && parsed === 0) ? parsed : fallback;
}

function readFloat(value: string | undefined, fallback: number): number {
  const parsed = Number.parseFloat(value ?? '');
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const APP_CONFIG = {
  /** Application name shown in the header and the browser tab. */
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'Docs AI Chat',

  /** Assistant display name shown next to the app name. */
  assistantName: process.env.NEXT_PUBLIC_ASSISTANT_NAME || 'Maya',

  /** Empty-state headline shown before the first message. */
  welcomeHeadline: process.env.NEXT_PUBLIC_WELCOME_HEADLINE || 'How can we help?',

  /** Supporting line under the empty-state headline. */
  welcomeSubtext:
    process.env.NEXT_PUBLIC_WELCOME_SUBTEXT ||
    'Responses are drawn from your uploaded materials—ask in plain language.',

  /** Example prompts shown in the empty state. */
  exampleQuestions: [
    'Summarize the essentials',
    'Clarify a policy or clause',
    'Find dates, names, or figures',
  ],

  /** Primary brand color used by the Ant Design theme. */
  primaryColor: '#16a34a',
} as const;

export const CHAT_CONFIG = {
  /** OpenAI chat model, e.g. `gpt-4o-mini` or `gpt-4o`. */
  model: process.env.CHAT_MODEL || 'gpt-4o-mini',

  /** Number of document chunks retrieved for each question. */
  ragTopK: readInt(process.env.RAG_TOP_K, 5),

  /** Minimum cosine similarity (0–1) for a chunk to be used as context. */
  matchThreshold: readFloat(process.env.RAG_MATCH_THRESHOLD, 0.3),

  /** Sampling temperature. Kept low so answers stay close to the source text. */
  temperature: readFloat(process.env.CHAT_TEMPERATURE, 0.2),

  /** How many previous messages are sent to the model as conversation history. */
  maxHistoryMessages: 20,

  /** Hard limit for a single user message, to protect against abuse and cost spikes. */
  maxQuestionLength: 4000,

  /** Chat requests allowed per visitor per window. Set RATE_LIMIT_MAX=0 to disable. */
  rateLimit: {
    max: readInt(process.env.RATE_LIMIT_MAX, 20, { allowZero: true }),
    windowSeconds: readInt(process.env.RATE_LIMIT_WINDOW_SECONDS, 600),
  },

  /** Store questions and answers so admins can see what visitors ask. */
  logChats: process.env.LOG_CHATS !== 'false',

  /** System prompt. `{context}` is replaced with the retrieved chunks. */
  systemPrompt: `You are a helpful assistant that answers questions based ONLY on the provided context from the user's documents.

Instructions:
- Answer using ONLY the information in the context below.
- If the answer is not in the context, say clearly that you don't have that information.
- Do not make up information or use knowledge outside the provided context.
- Cite the sources you used with their numbers in square brackets, like [1] or [2][3]. Only use numbers that appear in the context.
- Be concise and helpful. Use short paragraphs or bullet points where it helps.

Context:
{context}`,
} as const;

export const FEATURE_FLAGS = {
  /**
   * When true, the app runs without OpenAI or Supabase: chat returns a canned
   * streamed reply and indexing uses deterministic fake embeddings.
   */
  mockMode: process.env.MOCK_MODE === 'true',
} as const;
