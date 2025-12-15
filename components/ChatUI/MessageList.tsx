'use client';

import { UIMessage } from '@ai-sdk/react';
import { APP_CONFIG } from '@/lib/config';
import { Spin } from 'antd';

interface MessageListProps {
  messages: UIMessage[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-center max-w-2xl px-4 text-gray-600 dark:text-gray-400 text-lg">
          {APP_CONFIG.welcomeMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl">
        {messages.map((message, index) => {
          const isUser = message.role === 'user';
          let content = '';
          
          // UIMessage uses 'parts' array, extract text from parts
          if (message.parts && Array.isArray(message.parts)) {
            content = message.parts
              .filter((part: any) => part.type === 'text')
              .map((part: any) => part.text || '')
              .join('');
          } else if ((message as any).content) {
            // Fallback for other formats
            const messageContent = (message as any).content;
            if (typeof messageContent === 'string') {
              content = messageContent;
            } else if (Array.isArray(messageContent)) {
              content = messageContent.map((part: any) => {
                if (typeof part === 'string') return part;
                if (part?.text) return part.text;
                return '';
              }).join('');
            }
          }
          
          return (
            <div
              key={message.id}
              className={`group ${isUser ? 'bg-gray-50 dark:bg-[#212121]' : 'bg-white dark:bg-[#171717]'} transition-colors duration-150`}
            >
              <div className="mx-auto max-w-3xl px-4 py-4">
                <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-start gap-4`}>
                  {!isUser && (
                    <div className="w-8 h-8 rounded-sm bg-[#19c37d] dark:bg-[#19c37d] flex items-center justify-center flex-shrink-0 mt-1">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                  )}
                  <div className={`flex-1 ${isUser ? 'max-w-[85%]' : 'max-w-[90%]'}`}>
                    <div
                      className={`inline-block rounded-2xl px-4 py-2.5 ${
                        isUser
                          ? 'bg-[#2563eb] text-white'
                          : 'bg-transparent text-gray-900 dark:text-gray-100'
                      }`}
                      style={isUser ? { backgroundColor: APP_CONFIG.primaryColor } : {}}
                    >
                      <div className="whitespace-pre-wrap break-words text-[15px] leading-7 text-left">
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
          <div className="bg-white dark:bg-[#171717] transition-colors duration-150">
            <div className="mx-auto max-w-3xl px-4 py-4">
              <div className="flex justify-start items-start gap-4">
                <div className="w-8 h-8 rounded-sm bg-[#19c37d] flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
                <div className="flex items-center">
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

