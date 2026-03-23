/**
 * Application configuration for branding and feature flags.
 * 
 * This is the single source of truth for client-specific customization.
 * For each new client, update these values and optionally replace the logo file.
 */

export const APP_CONFIG = {
  /**
   * Application name displayed in the UI
   */
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'Docs AI Chat',

  /**
   * Primary brand color (used for buttons, links, accents)
   * Can be a hex color or Tailwind color class
   */
  primaryColor: '#2563eb', // Blue-600

  /**
   * URL path to a brand logo (public folder). Not shown in the chat header
   * (header uses the assistant avatar). Use for marketing, favicon, or future layouts.
   */
  logoUrl: '/logo-default.svg',

  /**
   * Humanoid assistant display name (shown next to the app title).
   * Override with NEXT_PUBLIC_ASSISTANT_NAME per client.
   */
  assistantName: process.env.NEXT_PUBLIC_ASSISTANT_NAME ?? 'Maya',

  /**
   * Empty-state headline (before first user message).
   * Override per client via NEXT_PUBLIC_WELCOME_HEADLINE.
   */
  welcomeHeadline:
    process.env.NEXT_PUBLIC_WELCOME_HEADLINE ?? 'How can we help?',

  /**
   * Supporting line under the headline—sets expectations (grounded answers, your content).
   * Override via NEXT_PUBLIC_WELCOME_SUBTEXT.
   */
  welcomeSubtext:
    process.env.NEXT_PUBLIC_WELCOME_SUBTEXT ??
    'Responses are drawn from your uploaded materials—ask in plain language.',

  /**
   * Whether password authentication is required
   * Set to true for Premium package clients
   */
  authRequired: process.env.AUTH_PASSWORD ? true : false,
};

/**
 * Chat model configuration
 */
export const CHAT_CONFIG = {
  /**
   * OpenAI model to use for chat completions
   * Options: gpt-4o, gpt-4o-mini, gpt-3.5-turbo
   */
  model: process.env.CHAT_MODEL || 'gpt-4o-mini',

  /**
   * Number of relevant chunks to retrieve for RAG
   */
  ragTopK: parseInt(process.env.RAG_TOP_K || '5', 10),

  /**
   * System prompt template for the AI assistant
   */
  systemPrompt: `You are a helpful assistant that answers questions based ONLY on the provided context from the user's documents.

Instructions:
- Answer questions using ONLY the information provided in the context below
- If the answer is not in the context, clearly state that you don't have that information
- Do not make up information or use knowledge outside the provided context
- Be concise and helpful
- If asked about something not in the context, politely explain that you can only answer based on the provided documents

Context:
{context}`,
};

/**
 * Runtime feature flags.
 */
export const FEATURE_FLAGS = {
  mockMode: process.env.MOCK_MODE === 'true',
};

