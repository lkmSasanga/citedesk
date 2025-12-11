import pdfParse from 'pdf-parse';

/**
 * Parses a PDF file and extracts text content.
 * 
 * @param pdfBuffer - Buffer containing the PDF file data
 * @returns Promise resolving to the extracted text content
 * @throws Error if PDF parsing fails
 */
export async function parsePdf(pdfBuffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
  try {
    const data = await pdfParse(pdfBuffer);
    return {
      text: data.text,
      metadata: {
        title: data.info?.Title,
        author: data.info?.Author,
        subject: data.info?.Subject,
        keywords: data.info?.Keywords,
        creator: data.info?.Creator,
        producer: data.info?.Producer,
        pages: data.numpages,
      },
    };
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

