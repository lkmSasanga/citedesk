'use client';

import { useEffect, useRef, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';

const MAX_TEXTAREA_HEIGHT = 200;

interface MessageInputProps {
  input: string;
  onInputChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onStop: () => void;
  isLoading: boolean;
}

export function MessageInput({ input, onInputChange, onSubmit, onStop, isLoading }: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Grow the textarea with its content, up to a maximum height.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [input]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends, Shift+Enter inserts a new line. Ignore Enter while composing (IME).
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        e.currentTarget.form?.requestSubmit();
      }
    }
  };

  const canSend = !isLoading && input.trim().length > 0;

  return (
    <form onSubmit={onSubmit} className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-[#171717]">
      <div className="mx-auto w-full max-w-4xl px-3 py-3 sm:px-4 sm:py-4">
        <div className="relative rounded-3xl border border-gray-200 bg-gray-50/80 shadow-sm transition-all duration-200 focus-within:border-green-500/40 focus-within:ring-2 focus-within:ring-green-500/20 dark:border-gray-700 dark:bg-gray-800/80">
          <label htmlFor="chat-input" className="sr-only">
            Message
          </label>
          <textarea
            id="chat-input"
            ref={textareaRef}
            value={input}
            onChange={onInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            className="block max-h-[200px] min-h-[48px] w-full resize-none overflow-y-auto border-0 bg-transparent px-4 py-3 pr-14 text-[15px] leading-6 text-gray-900 placeholder-gray-500 outline-none dark:text-gray-100 dark:placeholder-gray-400 sm:px-5"
          />

          {isLoading ? (
            <button
              type="button"
              onClick={onStop}
              className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 transition hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 dark:bg-gray-100 dark:hover:bg-gray-300 dark:focus:ring-offset-[#171717]"
              aria-label="Stop generating"
            >
              <span className="h-3 w-3 rounded-[3px] bg-white dark:bg-gray-900" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              className={`absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 dark:focus:ring-offset-[#171717] ${
                canSend
                  ? 'cursor-pointer bg-green-500 shadow-sm hover:scale-105 hover:bg-green-600 active:scale-95'
                  : 'cursor-not-allowed bg-gray-300 opacity-60 dark:bg-gray-600'
              }`}
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24" className={`h-4 w-4 ${canSend ? 'text-white' : 'text-gray-100'}`} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
