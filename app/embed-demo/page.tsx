'use client';

import { useState } from 'react';
import Link from 'next/link';

/**
 * Fake “host website” + bottom-right chat widget (iframe → /chat-widget).
 * Use this to validate layout, size, and performance before customer embeds.
 */
export default function EmbedDemoPage() {
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-dvh bg-linear-to-b from-slate-50 to-slate-100 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-sm font-semibold tracking-tight text-slate-800">
            Sample client site
          </span>
          <nav className="flex items-center gap-4 text-sm text-slate-600">
            <span className="hidden sm:inline">Products</span>
            <span className="hidden sm:inline">Pricing</span>
            <Link
              href="/"
              className="font-medium text-green-700 hover:text-green-800"
            >
              Full chat →
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wider text-green-700">
          Embed lab
        </p>
        <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          This page simulates a customer website
        </h1>
        <p className="mt-4 text-pretty text-slate-600">
          The chat opens in the bottom-right corner, like a typical support widget.
          It loads the same app as{' '}
          <code className="rounded bg-slate-200/80 px-1.5 py-0.5 text-sm">/chat-widget</code>{' '}
          inside an iframe—close to how you&apos;d embed on a real site (replace the
          origin with your deployed URL).
        </p>

        <div className="mt-10 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-slate-800">Placeholder content</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Scroll and resize
            the window to see how the widget behaves. Toggle the chat closed with the
            header control or the floating button.
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            For production embeds, set iframe dimensions and optionally pass query flags
            later (e.g. theme). Same-origin iframes work out of the box; cross-site
            embeds may need CSP / frame-ancestors on your deployment.
          </p>
        </div>
      </main>

      {/* Floating widget — panel stays mounted for smooth enter/exit */}
      <div className="pointer-events-none fixed bottom-0 right-0 z-50 flex flex-col items-end gap-3 p-4 sm:p-6">
        <div
          className={[
            'flex h-[min(620px,calc(100dvh-8rem))] w-[min(100vw-2rem,400px)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/15 will-change-transform',
            'transform-gpu transition-[transform,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            open
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none translate-y-[calc(100%+12px)] scale-95 opacity-0',
          ].join(' ')}
          aria-hidden={!open}
          inert={!open ? true : undefined}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50/90 px-3 py-2">
            <span className="text-xs font-medium text-slate-600">Widget preview</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="group flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
              aria-label="Close widget"
            >
              <svg
                className="h-5 w-5 stroke-slate-500 transition-colors group-hover:stroke-red-600 dark:stroke-slate-400 dark:group-hover:stroke-red-400"
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <iframe
            title="Embedded chat widget"
            src="/chat-widget"
            className="min-h-0 min-w-0 flex-1 border-0 bg-white"
            allow="clipboard-write"
          />
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-600 shadow-lg shadow-green-900/25 transition-[transform,box-shadow] duration-300 ease-out hover:scale-105 hover:bg-green-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 active:scale-95 [&_svg]:text-white"
          aria-expanded={open}
          aria-label={open ? 'Hide chat widget' : 'Open chat widget'}
        >
          <svg
            className="h-7 w-7 shrink-0 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.176C3.202 15.42 2.25 13.785 2.25 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
