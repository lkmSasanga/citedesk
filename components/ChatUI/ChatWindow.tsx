'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { APP_CONFIG } from '@/lib/config';
import { AssistantAvatar } from '@/components/ChatUI/AssistantAvatar';

export type ChatWindowVariant = 'page' | 'embed';

interface ChatWindowProps {
  /**
   * `embed` — fills a parent (e.g. iframe) for widget / embedded previews.
   * `page` — full app shell (default home experience).
   */
  variant?: ChatWindowVariant;
}

export function ChatWindow({ variant = 'page' }: ChatWindowProps) {
  const embed = variant === 'embed';
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim() && status !== 'streaming' && status !== 'submitted') {
      sendMessage({ text: input });
      setInput('');
    }
  };

  const isLoading = status === 'streaming' || status === 'submitted';


  return (
    <div
      className={
        embed
          ? 'flex h-full min-h-0 flex-col bg-gray-50 text-gray-900 dark:bg-[#101010] dark:text-gray-100'
          : 'min-h-screen bg-gray-50 text-gray-900 dark:bg-[#101010] dark:text-gray-100'
      }
    >
      <div
        className={
          embed
            ? 'flex h-full min-h-0 flex-1 flex-col px-2 py-2 sm:px-3 sm:py-3'
            : 'mx-auto flex h-screen max-w-5xl flex-col px-3 py-3 sm:px-4 sm:py-5'
        }
      >
        <div
          className={`flex min-h-0 flex-1 flex-col overflow-hidden border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#171717] ${
            embed ? 'rounded-2xl' : 'h-full rounded-3xl'
          }`}
        >
          <header className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 sm:px-5 dark:border-gray-800">
            <AssistantAvatar />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold sm:text-lg">
                <span>{APP_CONFIG.appName}</span>
                <span className="font-normal text-gray-400 dark:text-gray-500">
                  {' '}
                  ·{' '}
                </span>
                <span className="font-medium text-gray-800 dark:text-gray-100">
                  {APP_CONFIG.assistantName}
                </span>
              </h1>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                Grounded answers from your content
              </p>
            </div>
          </header>

          {error && (
            <div className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
              <p className="text-sm font-medium">Error: {error.message}</p>
              {error.message.includes('API key') && (
                <p className="mt-1 text-xs opacity-90">
                  Tip: Check `OPENAI_API_SETUP.md` for API key setup.
                </p>
              )}
            </div>
          )}

          <div className="min-h-0 flex-1">
            <MessageList messages={messages} isLoading={isLoading} />
          </div>

          <MessageInput
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
          />

          {!embed && (
            <footer className="border-t border-gray-200 px-4 py-2 text-center text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
              Answers are generated from uploaded documents.
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}

