'use client';

import { FormEvent } from 'react';
import { Input, Button } from 'antd';
import { SendOutlined, LoadingOutlined } from '@ant-design/icons';
import { APP_CONFIG } from '@/lib/config';

const { TextArea } = Input;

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
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <TextArea
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message..."
              disabled={isLoading}
              autoSize={{ minRows: 1, maxRows: 6 }}
              className="rounded-2xl border-gray-300 dark:border-gray-600"
              style={{
                fontSize: '15px',
                lineHeight: '1.5',
                padding: '12px 48px 12px 16px',
                resize: 'none',
                boxShadow: 'none',
              }}
            />
            <Button
              type="text"
              icon={isLoading ? <LoadingOutlined /> : <SendOutlined />}
              htmlType="submit"
              disabled={!canSend}
              loading={isLoading}
              className="absolute"
              style={{
                right: '8px',
                bottom: '8px',
                color: canSend ? APP_CONFIG.primaryColor : '#9ca3af',
                border: 'none',
                boxShadow: 'none',
                padding: '4px 8px',
                minWidth: 'auto',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Send message"
            />
          </div>
        </div>
      </div>
    </form>
  );
}

