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
      <div className="flex items-center justify-center h-full text-gray-500">
        <p className="text-center max-w-md px-4 text-base">
          {APP_CONFIG.welcomeMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      <div className="mx-auto max-w-4xl space-y-4">
        {messages.map((message) => {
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
              className={`flex ${isUser ? 'justify-end' : 'justify-start'} items-start gap-3`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <span className="text-gray-600 dark:text-gray-300 text-sm">AI</span>
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                  isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
                }`}
                style={isUser ? { backgroundColor: APP_CONFIG.primaryColor } : {}}
              >
                <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
                  {content}
                </div>
              </div>
              {isUser && (
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0" style={{ backgroundColor: APP_CONFIG.primaryColor }}>
                  <span className="text-white text-xs font-medium">You</span>
                </div>
              )}
            </div>
          );
        })}
        {isLoading && (
          <div className="flex justify-start items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <span className="text-gray-600 dark:text-gray-300 text-sm">AI</span>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 border border-gray-200 dark:border-gray-700">
              <Spin size="small" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

