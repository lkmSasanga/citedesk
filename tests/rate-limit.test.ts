import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkRateLimit, getClientIp, rateLimitKey } from '../lib/rate-limit';

describe('getClientIp', () => {
  it('uses the first x-forwarded-for address', () => {
    assert.equal(getClientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 10.0.0.1' })), '1.2.3.4');
  });

  it('falls back to x-real-ip, then "unknown"', () => {
    assert.equal(getClientIp(new Headers({ 'x-real-ip': '5.6.7.8' })), '5.6.7.8');
    assert.equal(getClientIp(new Headers()), 'unknown');
  });
});

describe('rateLimitKey', () => {
  it('never contains the raw IP and is stable', () => {
    const key = rateLimitKey('chat', '1.2.3.4');
    assert.ok(!key.includes('1.2.3.4'));
    assert.match(key, /^chat:[0-9a-f]{32}$/);
    assert.equal(key, rateLimitKey('chat', '1.2.3.4'));
  });
});

describe('checkRateLimit', () => {
  it('is disabled when max is 0, without touching the database', async () => {
    assert.equal(await checkRateLimit('k', { max: 0, windowSeconds: 60 }), true);
  });
});
