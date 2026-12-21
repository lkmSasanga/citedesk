import { ChatWindow } from '@/components/ChatUI/ChatWindow';
import { PasswordForm } from '@/components/ui/PasswordForm';
import { isAuthenticated } from '@/lib/auth';

export default async function Home() {
  if (!(await isAuthenticated())) {
    return <PasswordForm />;
  }
  return <ChatWindow />;
}
