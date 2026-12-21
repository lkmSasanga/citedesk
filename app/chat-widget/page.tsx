import { ChatWindow } from '@/components/ChatUI/ChatWindow';
import { PasswordForm } from '@/components/ui/PasswordForm';
import { isAuthenticated } from '@/lib/auth';

/**
 * Compact chat surface for embedding in an iframe.
 * Open `/embed-demo` to preview it as a floating widget on a sample page.
 */
export default async function ChatWidgetPage() {
  const authenticated = await isAuthenticated();

  return (
    <div className="h-dvh w-full overflow-hidden bg-gray-50 dark:bg-[#101010]">
      {authenticated ? <ChatWindow variant="embed" /> : <PasswordForm />}
    </div>
  );
}
