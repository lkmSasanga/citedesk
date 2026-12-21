import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { CopyButton, DeleteDocumentButton, SignOutButton } from '@/components/admin/AdminActions';
import { UploadForm } from '@/components/admin/UploadForm';
import { PasswordForm } from '@/components/ui/PasswordForm';
import { isStorageConfigured, MAX_UPLOAD_BYTES } from '@/lib/admin';
import { isAdminEnabled, isAuthenticated } from '@/lib/auth';
import { stripMarkdown } from '@/lib/chat/message-text';
import { APP_CONFIG, FEATURE_FLAGS } from '@/lib/config';
import {
  getUsageStats,
  listChatLogs,
  listDocuments,
  type ChatLogEntry,
  type DocumentSummary,
  type UsageStats,
} from '@/lib/documents/repository';

// Always render per request: settings and data can change at runtime.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: `Admin · ${APP_CONFIG.appName}`,
  robots: { index: false, follow: false },
};

function formatDate(iso: string): string {
  return `${new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  })} UTC`;
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-gray-50 px-4 dark:bg-[#101010]">
      <div className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-[#171717]">
        <h1 className="mb-3 text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
        <div className="space-y-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{children}</div>
      </div>
    </div>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#171717]">
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-[#171717]">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${highlight && value > 0 ? 'text-amber-600 dark:text-amber-400' : ''}`}>
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function DocumentsTable({ documents }: { documents: DocumentSummary[] }) {
  if (documents.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">No documents yet. Upload one above to get started.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <tr>
            <th className="py-2 pr-4 font-medium">Title</th>
            <th className="py-2 pr-4 font-medium">File</th>
            <th className="py-2 pr-4 font-medium">Pages</th>
            <th className="py-2 pr-4 font-medium">Chunks</th>
            <th className="py-2 pr-4 font-medium">Added</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {documents.map((doc) => (
            <tr key={doc.id}>
              <td className="py-2 pr-4 font-medium">
                {doc.title}
                {doc.slug && <span className="ml-2 text-xs font-normal text-gray-400">{doc.slug}</span>}
              </td>
              <td className="max-w-48 truncate py-2 pr-4 text-gray-500 dark:text-gray-400">{doc.fileName ?? '—'}</td>
              <td className="py-2 pr-4">{doc.pages ?? '—'}</td>
              <td className="py-2 pr-4">{doc.chunkCount ?? '—'}</td>
              <td className="whitespace-nowrap py-2 pr-4 text-gray-500 dark:text-gray-400">{formatDate(doc.createdAt)}</td>
              <td className="py-2 text-right">
                <DeleteDocumentButton id={doc.id} title={doc.title} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuestionsTable({ logs, unansweredOnly }: { logs: ChatLogEntry[]; unansweredOnly: boolean }) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {unansweredOnly ? 'Nothing unanswered. Your documents covered every question so far.' : 'No questions yet.'}
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 text-gray-500 dark:border-gray-800 dark:text-gray-400">
          <tr>
            <th className="py-2 pr-4 font-medium">Question</th>
            <th className="py-2 pr-4 font-medium">Answer</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 font-medium">When</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 align-top dark:divide-gray-800">
          {logs.map((log) => (
            <tr key={log.id}>
              <td className="max-w-xs py-2 pr-4 font-medium">{log.question}</td>
              <td className="max-w-md py-2 pr-4 text-gray-500 dark:text-gray-400">
                <span className="line-clamp-3">{log.answer ? stripMarkdown(log.answer) : '—'}</span>
              </td>
              <td className="whitespace-nowrap py-2 pr-4">
                {log.matchedChunks === 0 ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                    No match
                  </span>
                ) : (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-300">
                    {log.matchedChunks} {log.matchedChunks === 1 ? 'source' : 'sources'}
                  </span>
                )}
                {log.source === 'widget' && <span className="ml-1 text-xs text-gray-400">widget</span>}
              </td>
              <td className="whitespace-nowrap py-2 text-gray-500 dark:text-gray-400">{formatDate(log.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function getOrigin(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host') ?? 'localhost:3000';
  const protocol = headerList.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${protocol}://${host}`;
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!isAdminEnabled()) {
    return (
      <Notice title="The admin dashboard is disabled">
        <p>
          Set <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">ADMIN_PASSWORD</code> in your environment
          variables and restart the app to upload documents and see what visitors ask.
        </p>
      </Notice>
    );
  }

  if (!(await isAuthenticated('admin'))) {
    return <PasswordForm scope="admin" />;
  }

  if (!isStorageConfigured()) {
    return (
      <Notice title="Connect Supabase first">
        <p>
          The dashboard stores documents in Supabase. Set <code>SUPABASE_URL</code> and{' '}
          <code>SUPABASE_SECRET_KEY</code>, run <code>supabase/schema.sql</code> in your project, then restart.
        </p>
        <SignOutButton />
      </Notice>
    );
  }

  const { tab } = await searchParams;
  const unansweredOnly = tab === 'unanswered';

  let stats: UsageStats;
  let documents: DocumentSummary[];
  let logs: ChatLogEntry[];
  try {
    [stats, documents, logs] = await Promise.all([
      getUsageStats(),
      listDocuments(),
      listChatLogs({ unansweredOnly, limit: 100 }),
    ]);
  } catch (error) {
    return (
      <Notice title="Could not load the dashboard">
        <p>{error instanceof Error ? error.message : 'Unknown error.'}</p>
        <p>
          If you upgraded from an earlier version, run the latest <code>supabase/schema.sql</code> again. It is safe to
          re-run.
        </p>
        <SignOutButton />
      </Notice>
    );
  }

  const origin = await getOrigin();
  const snippet = `<script src="${origin}/widget.js" data-color="${APP_CONFIG.primaryColor}" defer></script>`;
  const tabClass = (active: boolean) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      active ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
    }`;

  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 dark:bg-[#101010] dark:text-gray-100">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-[#171717]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold">{APP_CONFIG.appName}</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Admin dashboard</p>
          </div>
          <nav className="flex items-center gap-1">
            <Link href="/" className="rounded-md px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
              Open chat
            </Link>
            <SignOutButton />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {FEATURE_FLAGS.mockMode && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
            MOCK_MODE is on: uploads use fake embeddings and the chat returns canned replies.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Documents" value={stats.documents} />
          <Stat label="Questions (7 days)" value={stats.questions7d} />
          <Stat label="Unanswered (7 days)" value={stats.unanswered7d} highlight />
        </div>

        <Card title="Add a document" description="Uploaded files are split into chunks, embedded and searchable right away.">
          <UploadForm maxMb={Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} />
        </Card>

        <Card title="Documents" description="Everything the assistant can answer from.">
          <DocumentsTable documents={documents} />
        </Card>

        <Card
          title="Questions"
          description="What visitors ask. “No match” means nothing relevant was found in your documents: a good hint for what to add next."
        >
          <div className="mb-4 flex gap-1">
            <Link href="/admin" className={tabClass(!unansweredOnly)}>
              All
            </Link>
            <Link href="/admin?tab=unanswered" className={tabClass(unansweredOnly)}>
              No match
            </Link>
          </div>
          <QuestionsTable logs={logs} unansweredOnly={unansweredOnly} />
        </Card>

        <Card title="Add the chat to your website" description="Paste this before the closing </body> tag of any site.">
          <div className="flex items-start gap-2">
            <pre className="flex-1 overflow-x-auto rounded-lg bg-gray-100 p-3 text-xs dark:bg-gray-900">{snippet}</pre>
            <CopyButton text={snippet} />
          </div>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            Then add that site&apos;s origin (for example <code>https://www.example.com</code>) to{' '}
            <code>ALLOWED_EMBED_ORIGINS</code>. Options: <code>data-position=&quot;left&quot;</code>,{' '}
            <code>data-title=&quot;Ask us anything&quot;</code>, <code>data-open=&quot;true&quot;</code>.{' '}
            <Link href="/embed-demo" className="text-green-700 underline dark:text-green-400">
              Preview it
            </Link>
            .
          </p>
        </Card>
      </main>
    </div>
  );
}
