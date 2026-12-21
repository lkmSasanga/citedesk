import { PDFParse } from 'pdf-parse';

/** File types that can be indexed. */
export const SUPPORTED_EXTENSIONS = ['.pdf', '.txt', '.md'] as const;

export interface ExtractedPage {
  /** 1-based page number. Plain-text files are treated as a single page. */
  pageNumber: number;
  text: string;
}

export interface ExtractedDocument {
  pages: ExtractedPage[];
  pageCount: number;
  title?: string;
  author?: string;
}

export function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot === -1 ? '' : fileName.slice(dot).toLowerCase();
}

export function isSupportedFile(fileName: string): boolean {
  return (SUPPORTED_EXTENSIONS as readonly string[]).includes(getExtension(fileName));
}

async function extractPdf(data: Uint8Array): Promise<ExtractedDocument> {
  // pdf.js takes ownership of the buffer, so give it a private copy.
  const parser = new PDFParse({ data: new Uint8Array(data) });
  try {
    // Must be sequential: parallel calls make pdf.js transfer the same buffer twice.
    const text = await parser.getText();
    const info = await parser.getInfo();
    const meta = (info.info ?? {}) as Record<string, unknown>;
    return {
      pages: text.pages.map((page) => ({ pageNumber: page.num, text: page.text })),
      pageCount: text.total,
      title: typeof meta.Title === 'string' && meta.Title ? meta.Title : undefined,
      author: typeof meta.Author === 'string' && meta.Author ? meta.Author : undefined,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read the PDF: ${reason}`);
  } finally {
    await parser.destroy();
  }
}

/** Extracts text, page by page, from a PDF, Markdown or plain-text file. */
export async function extractDocument(data: Uint8Array, fileName: string): Promise<ExtractedDocument> {
  const extension = getExtension(fileName);

  if (extension === '.pdf') {
    return extractPdf(data);
  }
  if (extension === '.txt' || extension === '.md') {
    const text = new TextDecoder('utf-8').decode(data);
    return { pages: [{ pageNumber: 1, text }], pageCount: 1 };
  }

  throw new Error(
    `Unsupported file type "${extension || fileName}". Use ${SUPPORTED_EXTENSIONS.join(', ')}.`
  );
}
