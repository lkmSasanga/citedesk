'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

interface PasswordFormProps {
  /** `chat` for visitors (AUTH_PASSWORD), `admin` for the dashboard (ADMIN_PASSWORD). */
  scope?: 'chat' | 'admin';
}

/** Password gate for the chat or the admin dashboard. */
export function PasswordForm({ scope = 'chat' }: PasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password, scope }),
      });

      const data = (await response.json().catch(() => ({}))) as { success?: boolean; error?: string };

      if (response.ok && data.success) {
        // Re-render the server component, which now sees the auth cookie.
        router.refresh();
      } else {
        setError(data.error || 'Invalid password');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-[#101010]">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 dark:border-gray-800 dark:bg-[#171717]">
          <h2 className="mb-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
            {scope === 'admin' ? 'Admin sign in' : 'Password Required'}
          </h2>
          <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
            {scope === 'admin'
              ? 'Enter the admin password to manage documents and see what visitors ask.'
              : 'Please enter the password to access this chat.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                placeholder="Enter password"
                autoComplete="current-password"
                autoFocus
              />
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !password.trim()}
              className="w-full rounded-xl bg-green-600 px-4 py-2.5 font-medium text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-offset-[#171717]"
            >
              {isLoading ? 'Verifying...' : scope === 'admin' ? 'Sign in' : 'Access Chat'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

