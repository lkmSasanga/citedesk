'use client';

import { useChat } from 'ai/react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { APP_CONFIG } from '@/lib/config';
import Image from 'next/image';

export function ChatWindow() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    api: '/api/chat',
  });

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center space-x-3">
        {APP_CONFIG.logoUrl && (
          <Image
            src={APP_CONFIG.logoUrl}
            alt="Logo"
            width={32}
            height={32}
            className="rounded"
          />
        )}
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {APP_CONFIG.appName}
        </h1>
      </header>

      {/* Error message */}
      {error && (
        <div className="mx-4 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200">
          <p className="text-sm">Error: {error.message}</p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <MessageList messages={messages} isLoading={isLoading} />
      </div>

      {/* Input */}
      <MessageInput
        input={input}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
      />

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 px-4 py-2 text-center text-xs text-gray-500 dark:text-gray-400">
        Answers based on your uploaded document(s).
      </footer>
    </div>
  );
}

