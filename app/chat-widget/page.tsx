import { ChatWindow } from '@/components/ChatUI/ChatWindow';

/**
 * Standalone chat surface for embedding (iframe, widget).
 * Open `/embed-demo` to preview bottom-right behavior on a fake site.
 */
export default function ChatWidgetPage() {
  return (
    <div className="h-dvh w-full overflow-hidden bg-gray-50 dark:bg-[#101010]">
      <ChatWindow variant="embed" />
    </div>
  );
}
