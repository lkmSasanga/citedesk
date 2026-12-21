import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createAuthToken, safeEqual } from '../lib/auth';

describe('auth tokens', () => {
  it('never stores the password itself', () => {
    const token = createAuthToken('hunter2');
    assert.notEqual(token, 'hunter2');
    assert.match(token, /^[0-9a-f]{64}$/);
  });

  it('is deterministic per password', () => {
    assert.equal(createAuthToken('a'), createAuthToken('a'));
    assert.notEqual(createAuthToken('a'), createAuthToken('b'));
  });

  it('gives different tokens per scope, even for the same password', () => {
    assert.notEqual(createAuthToken('same', 'chat'), createAuthToken('same', 'admin'));
  });

  it('compares safely', () => {
    assert.equal(safeEqual('abc', 'abc'), true);
    assert.equal(safeEqual('abc', 'abd'), false);
    assert.equal(safeEqual('abc', 'abcd'), false);
  });
});
