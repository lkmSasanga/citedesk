/** Small helpers for consistent JSON error responses from route handlers. */
export function jsonError(status: number, error: string, message?: string): Response {
  return Response.json(message ? { error, message } : { error }, { status });
}
