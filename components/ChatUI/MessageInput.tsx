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

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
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
          <div className="flex-1 relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message..."
              disabled={isLoading}
              rows={1}
              className="w-full resize-none bg-transparent border-0 outline-none px-4 py-3 pr-14 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-[15px] leading-6"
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
                absolute right-2 bottom-2
                w-8 h-8 rounded-full
                flex items-center justify-center
                transition-all duration-200
                ${canSend
                  ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                  : 'bg-gray-300 dark:bg-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                }
                disabled:opacity-50
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
              `}
              style={canSend ? { backgroundColor: APP_CONFIG.primaryColor } : {}}
              aria-label="Send message"
            >
              {isLoading ? (
                <LoadingOutlined className="text-sm" spin />
              ) : (
                <SendOutlined className="text-sm" />
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

