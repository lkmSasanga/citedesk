'use client';

import { UIMessage } from '@ai-sdk/react';
import { APP_CONFIG } from '@/lib/config';
import { Spin } from 'antd';

interface MessageListProps {
  messages: UIMessage[];
  isLoading: boolean;
}

type TextPart = { type: 'text'; text?: string };
type UnknownPart = { type?: string; text?: string } | string;

function extractMessageText(message: UIMessage): string {
  if (message.parts && Array.isArray(message.parts)) {
    return message.parts
      .filter((part): part is TextPart => typeof part === 'object' && part?.type === 'text')
      .map((part) => part.text ?? '')
      .join('');
  }

  const fallbackContent = (message as UIMessage & { content?: unknown }).content;
  if (typeof fallbackContent === 'string') {
    return fallbackContent;
  }

  if (Array.isArray(fallbackContent)) {
    return fallbackContent
      .map((part: UnknownPart) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && typeof part.text === 'string') return part.text;
        return '';
      })
      .join('');
  }

  return '';
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <div className="max-w-xl rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center dark:border-gray-700 dark:bg-gray-800/50">
          <p className="text-base text-gray-600 dark:text-gray-300 sm:text-lg">
            {APP_CONFIG.welcomeMessage}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl px-2 py-3 sm:px-3">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          const content = extractMessageText(message);
          
          return (
            <div key={message.id} className="group">
              <div className="px-2 py-1.5 sm:px-3 sm:py-2">
                <div className={`flex items-start gap-2.5 sm:gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#19c37d]">
                      <svg className="h-4.5 w-4.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                  )}
                  <div className={isUser ? 'flex max-w-[85%] justify-end sm:max-w-[75%]' : 'flex max-w-[90%] justify-start sm:max-w-[78%]'}>
                    <div
                      className={`px-4 py-3 ${
                        isUser
                          ? 'rounded-2xl rounded-br-md bg-green-500 text-white shadow-sm'
                          : 'rounded-2xl rounded-bl-md bg-gray-100 text-gray-900 dark:bg-gray-800/80 dark:text-gray-100'
                      }`}
                    >
                      <div className="whitespace-pre-wrap text-left text-[15px] leading-6 wrap-break-word">
                        {content}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div>
            <div className="px-4 py-2">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#19c37d]">
                  <svg className="h-4.5 w-4.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
                <div className="flex items-center rounded-2xl bg-gray-100 px-3.5 py-2.5 shadow-sm dark:bg-gray-800/80">
                  <Spin size="small" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

