'use client';

import { PasswordForm } from './PasswordForm';

export function AuthGuard() {
  const handleSuccess = () => {
    window.location.reload();
  };

  return <PasswordForm onSuccess={handleSuccess} />;
}

