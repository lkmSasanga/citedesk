import { MAX_UPLOAD_BYTES, requireAdmin } from '@/lib/admin';
import { isSupportedFile, SUPPORTED_EXTENSIONS } from '@/lib/documents/extract';
import { IngestError, ingestDocument } from '@/lib/documents/ingest';
import { listDocuments } from '@/lib/documents/repository';
import { jsonError } from '@/lib/http';

export const runtime = 'nodejs';
export const maxDuration = 60;

/** GET /api/admin/documents — lists indexed documents. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    return Response.json({ documents: await listDocuments() });
  } catch (error) {
    console.error('[api/admin/documents] List failed:', error);
    return jsonError(500, 'Could not load documents');
  }
}

/** POST /api/admin/documents — uploads and indexes a document (multipart form). */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!process.env.OPENAI_API_KEY && process.env.MOCK_MODE !== 'true') {
    return jsonError(500, 'Server misconfigured', 'OPENAI_API_KEY is required to index documents.');
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError(400, 'Invalid upload', 'Expected a multipart form with a file.');
  }

  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return jsonError(400, 'Invalid upload', 'Choose a file to upload.');
  }
  if (!isSupportedFile(file.name)) {
    return jsonError(400, 'Unsupported file', `Supported types: ${SUPPORTED_EXTENSIONS.join(', ')}.`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return jsonError(413, 'File too large', `Maximum size is ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB.`);
  }

  const titleField = form.get('title');
  const slugField = form.get('slug');
  const title = (typeof titleField === 'string' && titleField.trim()) || file.name.replace(/\.[^.]+$/, '');
  const slug = typeof slugField === 'string' && slugField.trim() ? slugField.trim() : null;

  try {
    const result = await ingestDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      fileName: file.name,
      title: title.slice(0, 200),
      slug,
      replace: form.get('replace') === 'true',
    });
    return Response.json({ success: true, ...result }, { status: result.replaced ? 200 : 201 });
  } catch (error) {
    if (error instanceof IngestError) {
      return jsonError(400, 'Could not index document', error.message);
    }
    console.error('[api/admin/documents] Upload failed:', error);
    return jsonError(500, 'Could not index document', error instanceof Error ? error.message : undefined);
  }
}
