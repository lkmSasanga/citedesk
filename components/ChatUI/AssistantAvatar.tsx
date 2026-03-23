/**
 * Friendly “human + chatbot” mark for the chat header — no external asset required.
 */
export function AssistantAvatar({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-400 via-green-500 to-teal-600 shadow-sm ring-2 ring-white/30 dark:ring-white/10 ${className}`}
      aria-hidden
    >
      {/* Human silhouette */}
      <svg
        className="h-7 w-7 text-white/95"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V20h14v-3.5c0-2.33-4.67-3.5-7-3.5z" />
      </svg>
      {/* Chat bubble badge — “bot” hint */}
      <div className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-md bg-white shadow-md ring-1 ring-gray-200/80 dark:bg-gray-900 dark:ring-gray-600">
        <svg
          className="h-3 w-3 text-green-600 dark:text-green-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </div>
    </div>
  );
}
