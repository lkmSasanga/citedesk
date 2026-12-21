'use client';

import type { UIMessage } from 'ai';
import { formatSourceLabel, getCitedIndexes, SOURCE_METADATA_KEY, type SourceMetadata } from '@/lib/chat/sources';

/** Reads our citation details from a message's `source-document` parts. */
export function getMessageSources(message: UIMessage): SourceMetadata[] {
  return message.parts.flatMap((part) => {
    if (part.type !== 'source-document') return [];
    const meta = part.providerMetadata?.[SOURCE_METADATA_KEY] as Partial<SourceMetadata> | undefined;
    if (!meta || typeof meta.index !== 'number') return [];
    return [
      {
        index: meta.index,
        documentTitle: meta.documentTitle ?? part.title,
        pageNumber: typeof meta.pageNumber === 'number' ? meta.pageNumber : null,
        snippet: meta.snippet ?? '',
      },
    ];
  });
}

interface SourceListProps {
  sources: SourceMetadata[];
  answer: string;
  citationPrefix: string;
}

/** Lists the sources an answer actually cites, in the order they were cited. */
export function SourceList({ sources, answer, citationPrefix }: SourceListProps) {
  const cited = getCitedIndexes(answer)
    .map((index) => sources.find((source) => source.index === index))
    .filter((source): source is SourceMetadata => source !== undefined);

  if (cited.length === 0) return null;

  return (
    <div className="mt-3 border-t border-gray-200 pt-2 dark:border-gray-700">
      <p className="mb-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">Sources</p>
      <ol className="space-y-1.5">
        {cited.map((source) => (
          <li key={source.index} id={`${citationPrefix}-${source.index}`} className="scroll-mt-4 text-xs">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-start gap-1.5 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                <span className="rounded bg-green-500/15 px-1 font-semibold text-green-700 dark:text-green-300">
                  {source.index}
                </span>
                <span className="font-medium">{formatSourceLabel(source)}</span>
              </summary>
              {source.snippet && (
                <p className="mt-1 border-l-2 border-green-500/40 pl-2 leading-relaxed text-gray-500 dark:text-gray-400">
                  {source.snippet}
                </p>
              )}
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}
