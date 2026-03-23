'use client';

import { UIMessage } from '@ai-sdk/react';
import { APP_CONFIG } from '@/lib/config';
import { Spin } from 'antd';

interface MessageListProps {
  messages: UIMessage[];
  isLoading: boolean;
}

type UnknownPart = { type?: string; text?: string } | string;

function extractMessageText(message: UIMessage): string {
  if (message.parts && Array.isArray(message.parts)) {
    return message.parts
      .filter(
        (part): boolean =>
          typeof part === 'object' && part !== null && (part as { type?: string }).type === 'text'
      )
      .map((part) => (part as { text?: string }).text ?? '')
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
    const hints = [
      'Summarize the essentials',
      'Clarify a policy or clause',
      'Find dates, names, or figures',
    ];

    return (
      <div className="flex h-full min-h-[40vh] items-center justify-center px-4 py-8">
        <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-gray-200/80 bg-linear-to-b from-white to-gray-50/90 px-8 py-12 text-center shadow-sm dark:border-gray-700/80 dark:from-gray-900 dark:to-gray-900/80">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-green-500/10 blur-2xl dark:bg-green-400/10"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-emerald-500/5 blur-2xl dark:bg-emerald-400/5"
            aria-hidden
          />

          <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/10 ring-1 ring-green-500/20 dark:bg-green-400/10 dark:ring-green-400/20">
            <svg
              className="h-7 w-7 text-green-600 dark:text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.176C3.202 15.42 2.25 13.785 2.25 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
              />
            </svg>
          </div>

          <h2 className="relative text-balance text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-50 sm:text-2xl">
            {APP_CONFIG.welcomeHeadline}
          </h2>
          <p className="relative mt-3 text-pretty text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:text-base">
            {APP_CONFIG.welcomeSubtext}
          </p>

          <ul
            className="relative mt-8 flex flex-col gap-2.5 text-left text-sm text-gray-500 dark:text-gray-500 sm:mx-auto sm:max-w-xs"
            aria-label="Example questions"
          >
            {hints.map((hint) => (
              <li
                key={hint}
                className="flex items-start gap-2.5 rounded-xl border border-gray-100 bg-white/60 px-3.5 py-2.5 dark:border-gray-700/60 dark:bg-gray-800/40"
              >
                <span
                  className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500 dark:bg-green-400"
                  aria-hidden
                />
                <span>{hint}</span>
              </li>
            ))}
          </ul>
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

