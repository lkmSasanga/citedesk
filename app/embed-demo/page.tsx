import Link from 'next/link';
import Script from 'next/script';
import { APP_CONFIG } from '@/lib/config';

/**
 * A fake "customer website" that loads the real embed script (`/widget.js`),
 * exactly as a site owner would. Use it to check the widget before embedding.
 */
export default function EmbedDemoPage() {
  return (
    <div className="min-h-dvh bg-linear-to-b from-slate-50 to-slate-100 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-sm font-semibold tracking-tight text-slate-800">Sample client site</span>
          <nav className="flex items-center gap-4 text-sm text-slate-600">
            <span className="hidden sm:inline">Products</span>
            <span className="hidden sm:inline">Pricing</span>
            <Link href="/" className="font-medium text-green-700 hover:text-green-800">
              Full chat →
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wider text-green-700">Embed preview</p>
        <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          This page simulates a customer website
        </h1>
        <p className="mt-4 text-pretty text-slate-600">
          The chat button in the corner comes from one line of HTML, the same snippet you can copy from the admin
          dashboard:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100">
          {`<script src="https://your-deployment/widget.js" data-color="${APP_CONFIG.primaryColor}" defer></script>`}
        </pre>

        <div className="mt-10 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-slate-800">How it works</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>The script adds a floating button. The chat itself loads in an iframe only when it is first opened.</li>
            <li>
              Browsers only show the chat on sites listed in <code>ALLOWED_EMBED_ORIGINS</code>, so nobody else can embed
              your bot.
            </li>
            <li>
              Customize it with <code>data-color</code>, <code>data-position=&quot;left&quot;</code>,{' '}
              <code>data-title</code> and <code>data-open</code>, or control it from JavaScript with{' '}
              <code>window.PdfChatbot.open()</code>.
            </li>
          </ul>
        </div>
      </main>

      <Script src="/widget.js" strategy="afterInteractive" data-color={APP_CONFIG.primaryColor} data-open="true" />
    </div>
  );
}
