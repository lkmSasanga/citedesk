'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { APP_CONFIG } from '@/lib/config';
import Image from 'next/image';

export function ChatWindow() {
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
    <div className="flex flex-col h-screen bg-white dark:bg-[#171717]">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center space-x-3 bg-white dark:bg-[#171717]">
        {APP_CONFIG.logoUrl && (
          <Image
            src={APP_CONFIG.logoUrl}
            alt="Logo"
            width={32}
            height={32}
            className="rounded"
            unoptimized={APP_CONFIG.logoUrl.endsWith('.svg')}
          />
        )}
        <h1 className="text-lg font-medium text-gray-900 dark:text-gray-100">
          {APP_CONFIG.appName}
        </h1>
      </header>

      {/* Error message */}
      {error && (
        <div className="mx-4 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200">
          <p className="text-sm font-medium">Error: {error.message}</p>
          {error.message.includes('API key') && (
            <p className="text-xs mt-2 opacity-90">
              💡 Tip: Check OPENAI_API_SETUP.md for instructions on getting an API key.
            </p>
          )}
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
      <footer className="border-t border-gray-200 dark:border-gray-800 px-4 py-2 text-center text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-[#171717]">
        Answers based on your uploaded document(s).
      </footer>
    </div>
  );
}

