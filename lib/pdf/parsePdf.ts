import { PDFParse } from 'pdf-parse';

/**
 * Parses a PDF file and extracts text content.
 * 
 * @param pdfBuffer - Buffer containing the PDF file data
 * @returns Promise resolving to the extracted text content
 * @throws Error if PDF parsing fails
 */
export async function parsePdf(pdfBuffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: pdfBuffer });
  try {
    const result = await parser.getText();
    return result.text;
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  } finally {
    await parser.destroy();
  }
}

/**
 * Parses a PDF file and returns metadata along with text.
 * 
 * @param pdfBuffer - Buffer containing the PDF file data
 * @returns Promise resolving to an object with text and metadata
 */
export async function parsePdfWithMetadata(pdfBuffer: Buffer): Promise<{
  text: string;
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string;
    creator?: string;
    producer?: string;
    pages: number;
  };
}> {
  const parser = new PDFParse({ data: pdfBuffer });
  try {
    const [textResult, infoResult] = await Promise.all([
      parser.getText(),
      parser.getInfo(),
    ]);

    const info = infoResult.info as Record<string, string | undefined> | undefined;
    return {
      text: textResult.text,
      metadata: {
        title: info?.Title,
        author: info?.Author,
        subject: info?.Subject,
        keywords: info?.Keywords,
        creator: info?.Creator,
        producer: info?.Producer,
        pages: textResult.total,
      },
    };
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  } finally {
    await parser.destroy();
  }
}

