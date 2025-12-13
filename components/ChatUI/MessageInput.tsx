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
    <form onSubmit={handleSubmit} className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="mx-auto max-w-4xl px-4 py-4">
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <TextArea
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              disabled={isLoading}
              autoSize={{ minRows: 1, maxRows: 6 }}
              className="rounded-2xl"
              style={{
                fontSize: '15px',
                lineHeight: '1.5',
                padding: '12px 16px',
              }}
            />
          </div>
          <Button
            type="primary"
            icon={isLoading ? <LoadingOutlined /> : <SendOutlined />}
            htmlType="submit"
            disabled={!canSend}
            loading={isLoading}
            shape="circle"
            size="large"
            style={{
              width: '48px',
              height: '48px',
              minWidth: '48px',
              backgroundColor: canSend ? APP_CONFIG.primaryColor : undefined,
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
            aria-label="Send message"
          />
        </div>
      </div>
    </form>
  );
}

