'use client';

import { FormEvent, useRef, useEffect } from 'react';
import { SendOutlined, LoadingOutlined } from '@ant-design/icons';

interface MessageInputProps {
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

export function MessageInput({
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea - grows with content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      // Allow it to grow naturally, max 200px then scroll
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        e.currentTarget.form?.requestSubmit();
      }
    }
  };

  const canSend = !isLoading && input.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-[#171717]">
      <div className="mx-auto w-full max-w-4xl px-3 py-3 sm:px-4 sm:py-4">
        <div className="relative flex items-end gap-2">
          <div className="relative flex-1 rounded-3xl border border-gray-200 bg-gray-50/80 shadow-sm transition-all duration-200 focus-within:border-green-500/40 focus-within:ring-2 focus-within:ring-green-500/20 dark:border-gray-700 dark:bg-gray-800/80">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              disabled={isLoading}
              rows={1}
              className="w-full resize-none bg-transparent border-0 px-4 py-3 pr-14 text-[15px] leading-6 text-gray-900 placeholder-gray-500 outline-none dark:text-gray-100 dark:placeholder-gray-400 sm:px-5"
              style={{
                minHeight: '24px',
                maxHeight: '200px',
                overflowY: 'auto',
              }}
            />
            <button
              type="submit"
              disabled={!canSend}
              className={`
                absolute bottom-2 right-2
                flex h-8 w-8 items-center justify-center rounded-full
                transition-all duration-200 ease-in-out
                ${canSend
                  ? 'cursor-pointer bg-green-500 shadow-sm hover:scale-105 hover:bg-green-600 hover:shadow-md active:scale-95 active:bg-green-700 [&_.anticon]:text-white! [&_.anticon_svg]:text-white!'
                  : 'cursor-not-allowed bg-gray-300 opacity-60 dark:bg-gray-600'
                }
                focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 dark:focus:ring-offset-[#171717]
                disabled:cursor-not-allowed
              `}
              aria-label="Send message"
            >
              {isLoading ? (
                <LoadingOutlined
                  spin
                  className="text-sm!"
                  style={{
                    fontSize: 14,
                    color: canSend ? '#ffffff' : '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                />
              ) : (
                <SendOutlined
                  style={{
                    fontSize: 14,
                    color: canSend ? '#ffffff' : '#e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                />
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

