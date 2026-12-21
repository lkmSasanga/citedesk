import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createMockEmbedding, EMBEDDING_DIMENSION, embedTexts } from '../lib/rag/embeddings';

describe('mock embeddings', () => {
  it('are deterministic and the right size', () => {
    const a = createMockEmbedding('hello');
    assert.equal(a.length, EMBEDDING_DIMENSION);
    assert.deepEqual(a, createMockEmbedding('hello'));
    assert.notDeepEqual(a, createMockEmbedding('world'));
    assert.ok(a.every((v) => v >= -1 && v <= 1));
  });

  it('are used by embedTexts in MOCK_MODE', async () => {
    process.env.MOCK_MODE = 'true';
    try {
      const vectors = await embedTexts(['one', 'two']);
      assert.equal(vectors.length, 2);
      assert.deepEqual(vectors[0], createMockEmbedding('one'));
    } finally {
      delete process.env.MOCK_MODE;
    }
  });
});
