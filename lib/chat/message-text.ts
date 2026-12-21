/**
 * Helpers for reading plain text out of AI SDK UI messages.
 * Kept dependency-free so they can run on both the server and the client.
 */

type MessageLike = {
  parts?: ReadonlyArray<unknown>;
};

function isTextPart(part: unknown): part is { type: 'text'; text: string } {
  return (
    typeof part === 'object' &&
    part !== null &&
    (part as { type?: unknown }).type === 'text' &&
    typeof (part as { text?: unknown }).text === 'string'
  );
}

/** Joins all text parts of a message. Non-text parts (tools, files…) are ignored. */
export function getMessageText(message: MessageLike): string {
  if (!Array.isArray(message.parts)) {
    return '';
  }
  return message.parts.filter(isTextPart).map((part) => part.text).join('');
}

/**
 * Turns an error thrown by the chat transport into a user-friendly message.
 * The transport passes the raw response body through, which is JSON for our API.
 */
export function getErrorMessage(error: Error | undefined): string | null {
  if (!error) {
    return null;
  }
  try {
    const parsed = JSON.parse(error.message) as { message?: unknown; error?: unknown };
    if (typeof parsed.message === 'string') return parsed.message;
    if (typeof parsed.error === 'string') return parsed.error;
  } catch {
    // Not JSON — fall through to the raw message.
  }
  return error.message || 'Something went wrong. Please try again.';
}

/** Removes common Markdown formatting for short plain-text previews. */
export function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(\*|_)(.+?)\1/g, '$2')
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+)/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}
