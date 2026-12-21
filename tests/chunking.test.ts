import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getOverlapText, normalizeText, splitLongText, splitTextIntoChunks } from '../lib/rag/chunking';

const sentence = 'The quick brown fox jumps over the lazy dog. ';

describe('normalizeText', () => {
  it('normalises line endings and collapses blank lines', () => {
    assert.equal(normalizeText('a\r\n\r\n\r\n\r\nb  c \n'), 'a\n\nb c');
  });
});

describe('splitTextIntoChunks', () => {
  it('returns no chunks for empty input', () => {
    assert.deepEqual(splitTextIntoChunks('   \n\n '), []);
  });

  it('keeps short documents instead of dropping them', () => {
    assert.deepEqual(splitTextIntoChunks('Short document.'), ['Short document.']);
  });

  it('packs paragraphs into chunks no larger than size + overlap', () => {
    const paragraphs = Array.from({ length: 30 }, (_, i) => `Paragraph ${i}. ${sentence.repeat(3)}`);
    const chunks = splitTextIntoChunks(paragraphs.join('\n\n'), { chunkSize: 500, chunkOverlap: 50 });

    assert.ok(chunks.length > 1);
    for (const chunk of chunks) {
      assert.ok(chunk.length <= 500 + 50 + 2, `chunk too long: ${chunk.length}`);
    }
  });

  it('does not lose any paragraph', () => {
    const paragraphs = Array.from({ length: 20 }, (_, i) => `Marker-${i} ${sentence.repeat(4)}`);
    const joined = splitTextIntoChunks(paragraphs.join('\n\n'), { chunkSize: 400, chunkOverlap: 40 }).join(' ');
    for (let i = 0; i < 20; i++) {
      assert.ok(joined.includes(`Marker-${i} `), `missing Marker-${i}`);
    }
  });

  it('overlaps consecutive chunks', () => {
    const text = Array.from({ length: 10 }, (_, i) => `Section ${i}. ${sentence.repeat(5)}`).join('\n\n');
    const [first, second] = splitTextIntoChunks(text, { chunkSize: 300, chunkOverlap: 60 });
    const overlap = getOverlapText(first, 60);
    assert.ok(overlap.length > 0);
    assert.ok(second.startsWith(overlap));
  });

  it('merges a tiny trailing chunk into the previous one', () => {
    const text = `${sentence.repeat(10)}\n\nEnd.`;
    const chunks = splitTextIntoChunks(text, { chunkSize: 460, chunkOverlap: 0, minChunkSize: 50 });
    assert.ok(chunks[chunks.length - 1].endsWith('End.'));
    assert.ok(chunks.every((chunk) => chunk.length >= 50));
  });

  it('rejects invalid options', () => {
    assert.throws(() => splitTextIntoChunks('x', { chunkSize: 100, chunkOverlap: 100 }));
  });
});

describe('splitLongText', () => {
  it('splits at sentence boundaries when possible', () => {
    const pieces = splitLongText(sentence.repeat(20), 200);
    assert.ok(pieces.length > 1);
    for (const piece of pieces.slice(0, -1)) {
      assert.ok(piece.endsWith('.'), `expected sentence end: "${piece.slice(-20)}"`);
      assert.ok(piece.length <= 200);
    }
  });

  it('hard-cuts text without any whitespace', () => {
    const pieces = splitLongText('x'.repeat(250), 100);
    assert.deepEqual(pieces.map((p) => p.length), [100, 100, 50]);
  });
});
