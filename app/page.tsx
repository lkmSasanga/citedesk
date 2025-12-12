import { ChatWindow } from '@/components/ChatUI/ChatWindow';
import { AuthGuard } from '@/components/ui/AuthGuard';
import { isAuthenticated } from '@/lib/auth';
import { APP_CONFIG } from '@/lib/config';

export default async function Home() {
  // Check authentication if required
  if (APP_CONFIG.authRequired) {
    const authenticated = await isAuthenticated();
    
    if (!authenticated) {
      return <AuthGuard />;
    }
  }

  return <ChatWindow />;
}
