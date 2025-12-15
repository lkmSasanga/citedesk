'use client';

import { FormEvent, useRef, useEffect } from 'react';
import { SendOutlined, LoadingOutlined } from '@ant-design/icons';
import { APP_CONFIG } from '@/lib/config';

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
        handleSubmit(e as any);
      }
    }
  };

  const canSend = !isLoading && input.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-[#171717]">
      <div className="mx-auto max-w-3xl px-4 py-3">
        <div className="relative flex items-end">
          <div className="flex-1 relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm hover:shadow-md transition-shadow duration-200">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message..."
              disabled={isLoading}
              rows={1}
              className="w-full resize-none bg-transparent border-0 outline-none px-4 py-3 pr-12 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-[15px] leading-6"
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
                absolute right-1.5 bottom-1.5
                w-7 h-7 rounded-full
                flex items-center justify-center
                transition-all duration-200 ease-in-out
                ${canSend
                  ? 'bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 cursor-pointer shadow-sm hover:shadow-md'
                  : 'bg-transparent cursor-not-allowed opacity-0'
                }
                focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2
                disabled:cursor-not-allowed
              `}
              aria-label="Send message"
            >
              {isLoading ? (
                <LoadingOutlined className="text-xs" spin />
              ) : (
                <SendOutlined className="text-xs" />
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

