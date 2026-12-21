import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildContext, buildSources, getCitedIndexes, linkCitations, makeSnippet } from '../lib/chat/sources';
import type { RetrievedChunk } from '../lib/rag/query';

function chunk(overrides: Partial<RetrievedChunk>): RetrievedChunk {
  return {
    id: 'c',
    documentId: 'doc-a',
    documentTitle: 'Handbook',
    chunkIndex: 0,
    pageNumber: 1,
    content: 'text',
    similarity: 0.9,
    ...overrides,
  };
}

describe('buildSources', () => {
  it('groups chunks from the same page and numbers sources by relevance', () => {
    const sources = buildSources([
      chunk({ pageNumber: 4, content: 'coworking' }),
      chunk({ pageNumber: 2, content: 'equipment' }),
      chunk({ pageNumber: 4, content: 'day passes' }),
      chunk({ documentId: 'doc-b', documentTitle: 'FAQ', pageNumber: 4, content: 'dog' }),
    ]);

    assert.deepEqual(
      sources.map((s) => [s.index, s.documentTitle, s.pageNumber]),
      [
        [1, 'Handbook', 4],
        [2, 'Handbook', 2],
        [3, 'FAQ', 4],
      ]
    );
    assert.equal(sources[0].content, 'coworking\n\nday passes');
  });

  it('returns nothing for no chunks', () => {
    assert.deepEqual(buildSources([]), []);
  });
});

describe('buildContext', () => {
  it('labels each source with its number, title and page', () => {
    const context = buildContext(buildSources([chunk({ pageNumber: 3, content: 'Leave is 25 days.' })]));
    assert.equal(context, '[1] Handbook, p. 3\nLeave is 25 days.');
  });

  it('tells the model when nothing was found', () => {
    assert.match(buildContext([]), /No relevant context/);
  });
});

describe('getCitedIndexes', () => {
  it('returns unique citation numbers in order of appearance', () => {
    assert.deepEqual(getCitedIndexes('See [2] and [1][2], also [10].'), [2, 1, 10]);
  });
});

describe('linkCitations', () => {
  it('links citations that have a source and leaves others alone', () => {
    const out = linkCitations('Yes [1], see [3].', 'cite-m1', new Set([1]));
    assert.equal(out, 'Yes [\\[1\\]](#cite-m1-1), see [3].');
  });

  it('does not touch markdown links or reference definitions', () => {
    const text = 'A [1](https://x.com) link and\n\n[1]: https://y.com';
    assert.equal(linkCitations(text, 'p', new Set([1])), text);
  });
});

describe('makeSnippet', () => {
  it('collapses whitespace and truncates at a word boundary', () => {
    const snippet = makeSnippet(`word  \n `.repeat(100), 30);
    assert.ok(snippet.length <= 31);
    assert.ok(snippet.endsWith('…'));
    assert.ok(!snippet.includes('  '));
  });
});
