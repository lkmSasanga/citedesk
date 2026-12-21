import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getErrorMessage, getMessageText, stripMarkdown } from '../lib/chat/message-text';

describe('getMessageText', () => {
  it('joins text parts and ignores other parts', () => {
    const message = {
      parts: [
        { type: 'step-start' },
        { type: 'text', text: 'Hello, ' },
        { type: 'reasoning', text: 'ignored' },
        { type: 'text', text: 'world' },
      ],
    };
    assert.equal(getMessageText(message), 'Hello, world');
  });

  it('handles messages without parts', () => {
    assert.equal(getMessageText({}), '');
  });
});

describe('getErrorMessage', () => {
  it('reads the message field from a JSON error body', () => {
    const error = new Error(JSON.stringify({ error: 'Unauthorized', message: 'Please sign in.' }));
    assert.equal(getErrorMessage(error), 'Please sign in.');
  });

  it('falls back to the raw message', () => {
    assert.equal(getErrorMessage(new Error('Network down')), 'Network down');
  });

  it('returns null without an error', () => {
    assert.equal(getErrorMessage(undefined), null);
  });
});

describe('stripMarkdown', () => {
  it('removes emphasis, code, links, headings and list markers but keeps citations', () => {
    const md = '# Title\n\n- You get **8 days** [1] and `25 USD`, see [docs](https://x.com).';
    assert.equal(stripMarkdown(md), 'Title You get 8 days [1] and 25 USD, see docs.');
  });
});
