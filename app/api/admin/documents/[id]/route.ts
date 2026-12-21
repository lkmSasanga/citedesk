import { requireAdmin } from '@/lib/admin';
import { deleteDocument } from '@/lib/documents/repository';
import { jsonError } from '@/lib/http';

export const runtime = 'nodejs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** DELETE /api/admin/documents/:id — removes a document and its chunks. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  if (!UUID.test(id)) {
    return jsonError(400, 'Invalid document id');
  }

  try {
    await deleteDocument(id);
    return Response.json({ success: true });
  } catch (error) {
    console.error('[api/admin/documents] Delete failed:', error);
    return jsonError(500, 'Could not delete document');
  }
}
