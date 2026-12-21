import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { getFrameAncestorsDirective } from '../lib/embed-policy';

const original = { ...process.env };

afterEach(() => {
  delete process.env.ALLOWED_EMBED_ORIGINS;
  delete process.env.ALLOW_EMBED_ANYWHERE;
  Object.assign(process.env, original);
});

describe('getFrameAncestorsDirective', () => {
  it("defaults to 'self'", () => {
    assert.equal(getFrameAncestorsDirective(), "'self'");
  });

  it('adds valid origins, strips paths and ignores junk', () => {
    process.env.ALLOWED_EMBED_ORIGINS = 'https://b.com/page, https://a.com ,javascript:alert(1),not a url';
    assert.equal(getFrameAncestorsDirective(), "'self' https://a.com https://b.com");
  });

  it('allows any origin only when explicitly enabled', () => {
    process.env.ALLOW_EMBED_ANYWHERE = 'true';
    assert.equal(getFrameAncestorsDirective(), '*');
  });
});
