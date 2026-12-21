'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface UploadFormProps {
  maxMb: number;
}

type Status = { kind: 'idle' } | { kind: 'uploading' } | { kind: 'success'; message: string } | { kind: 'error'; message: string };

export function UploadForm({ maxMb }: UploadFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) {
      setStatus({ kind: 'error', message: 'Choose a file first.' });
      return;
    }
    if (file.size > maxMb * 1024 * 1024) {
      setStatus({ kind: 'error', message: `That file is larger than ${maxMb} MB.` });
      return;
    }
    form.set('replace', form.get('replace') === 'on' ? 'true' : 'false');

    setStatus({ kind: 'uploading' });
    try {
      const response = await fetch('/api/admin/documents', { method: 'POST', body: form });
      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
        chunks?: number;
        pages?: number;
        replaced?: boolean;
      };
      if (!response.ok) {
        setStatus({ kind: 'error', message: data.message ?? data.error ?? 'Upload failed.' });
        return;
      }
      setStatus({
        kind: 'success',
        message: `${data.replaced ? 'Re-indexed' : 'Indexed'} ${file.name}: ${data.pages} page(s), ${data.chunks} chunks.`,
      });
      formRef.current?.reset();
      router.refresh();
    } catch {
      setStatus({ kind: 'error', message: 'Network error. Please try again.' });
    }
  };

  const busy = status.kind === 'uploading';
  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-700 dark:bg-gray-900';

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="file" className="mb-1 block text-sm font-medium">
          File <span className="font-normal text-gray-500">(PDF, TXT or MD, up to {maxMb} MB)</span>
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
          required
          disabled={busy}
          className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-green-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-green-700 hover:file:bg-green-100 dark:file:bg-green-900/30 dark:file:text-green-300"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium">
            Title <span className="font-normal text-gray-500">(shown in citations)</span>
          </label>
          <input id="title" name="title" maxLength={200} placeholder="Defaults to the file name" disabled={busy} className={inputClass} />
        </div>
        <div>
          <label htmlFor="slug" className="mb-1 block text-sm font-medium">
            Slug <span className="font-normal text-gray-500">(optional, for re-indexing)</span>
          </label>
          <input id="slug" name="slug" maxLength={100} pattern="[a-z0-9\-]+" placeholder="employee-handbook" disabled={busy} className={inputClass} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
        <input type="checkbox" name="replace" disabled={busy} className="h-4 w-4 accent-green-600" />
        Replace the existing document with this slug
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Indexing… this can take a minute' : 'Upload and index'}
        </button>
        {status.kind === 'success' && <p role="status" className="text-sm text-green-700 dark:text-green-400">{status.message}</p>}
        {status.kind === 'error' && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{status.message}</p>}
      </div>
    </form>
  );
}
