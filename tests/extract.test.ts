import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { extractDocument, getExtension, isSupportedFile } from '../lib/documents/extract';
import { chunkPages } from '../lib/rag/chunking';

describe('file types', () => {
  it('recognises supported extensions case-insensitively', () => {
    assert.equal(getExtension('Report.PDF'), '.pdf');
    assert.equal(isSupportedFile('notes.md'), true);
    assert.equal(isSupportedFile('virus.exe'), false);
    assert.equal(isSupportedFile('no-extension'), false);
  });
});

describe('extractDocument', () => {
  it('reads the sample PDF page by page', async () => {
    const doc = await extractDocument(readFileSync('examples/sample-handbook.pdf'), 'sample-handbook.pdf');
    assert.equal(doc.pageCount, 5);
    assert.equal(doc.title, 'Acme Remote Work Handbook');
    const coworking = doc.pages.find((page) => page.text.includes('Coworking spaces'));
    assert.equal(coworking?.pageNumber, 4);
  });

  it('treats text files as a single page', async () => {
    const doc = await extractDocument(new TextEncoder().encode('# Title\n\nHello'), 'notes.md');
    assert.deepEqual(doc.pages, [{ pageNumber: 1, text: '# Title\n\nHello' }]);
  });

  it('rejects unsupported files', async () => {
    await assert.rejects(extractDocument(new Uint8Array([1]), 'image.png'), /Unsupported file type/);
  });
});

describe('chunkPages', () => {
  it('keeps the page number on every chunk and skips empty pages', () => {
    const chunks = chunkPages([
      { pageNumber: 1, text: 'First page.' },
      { pageNumber: 2, text: '   ' },
      { pageNumber: 3, text: 'Third page.' },
    ]);
    assert.deepEqual(chunks, [
      { content: 'First page.', pageNumber: 1 },
      { content: 'Third page.', pageNumber: 3 },
    ]);
  });
});
