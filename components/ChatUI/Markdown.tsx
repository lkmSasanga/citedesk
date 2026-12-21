'use client';

import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { linkCitations } from '@/lib/chat/sources';

interface MarkdownProps {
  text: string;
  /** Unique per message, used to link citation markers to the sources list. */
  citationPrefix: string;
  /** Citation numbers that have a source. Other `[n]` markers are left as plain text. */
  citations: ReadonlySet<number>;
}

const components: Components = {
  a: ({ href, children }) => {
    if (href?.startsWith('#')) {
      return (
        <a
          href={href}
          className="mx-0.5 inline-flex items-center rounded bg-green-500/15 px-1 align-super text-[11px] font-semibold leading-4 text-green-700 no-underline hover:bg-green-500/25 dark:text-green-300"
        >
          {children}
        </a>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-green-700 underline dark:text-green-400">
        {children}
      </a>
    );
  },
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
  h1: ({ children }) => <h3 className="mb-2 mt-3 text-base font-semibold first:mt-0">{children}</h3>,
  h2: ({ children }) => <h3 className="mb-2 mt-3 text-base font-semibold first:mt-0">{children}</h3>,
  h3: ({ children }) => <h3 className="mb-1 mt-3 font-semibold first:mt-0">{children}</h3>,
  code: ({ children }) => (
    <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-[13px] dark:bg-white/10">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-lg bg-black/5 p-3 text-[13px] dark:bg-white/10">{children}</pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-gray-300 pl-3 text-gray-600 dark:border-gray-600 dark:text-gray-300">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-gray-300 px-2 py-1 text-left dark:border-gray-600">{children}</th>,
  td: ({ children }) => <td className="border border-gray-300 px-2 py-1 dark:border-gray-600">{children}</td>,
};

/** Renders assistant answers as Markdown. Raw HTML is not allowed. */
export function Markdown({ text, citationPrefix, citations }: MarkdownProps) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {linkCitations(text, citationPrefix, citations)}
    </ReactMarkdown>
  );
}
