'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Icon } from '@/components/Icons';
import { useToast } from '@/components/ui/ToastProvider';

const hasGoogleOAuth = process.env.NEXT_PUBLIC_GOOGLE_OAUTH === 'true';
const hasGitHubOAuth = process.env.NEXT_PUBLIC_GITHUB_OAUTH === 'true';

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center px-4 py-8">Loading sign in…</div>}>
      <SignInContent />
    </Suspense>
  );
}

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setError('Invalid email or password');
        showToast('Invalid email or password', 'error');
      } else if (result?.ok) {
        await new Promise(resolve => setTimeout(resolve, 500));
        showToast('Signed in successfully', 'success');
        router.push(result.url || callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError('An error occurred during sign in');
      console.error('Sign in error:', err);
      showToast('Sign in failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-sm animate-fade-in-up">
        <Link href="/" className="text-gray-500 hover:text-gray-900 text-sm mb-6 inline-flex items-center gap-1.5 transition-colors">
          <Icon.ChevronLeft className="w-3 h-3" /> Back to LearnWave
        </Link>
        <h1 className="text-2xl font-bold mb-1 text-gray-900">Welcome back</h1>
        <p className="text-gray-500 text-sm mb-6">
          Sign in to continue your learning journey.
        </p>

        {(hasGoogleOAuth || hasGitHubOAuth) && (
          <div className="space-y-2.5 mb-6">
            {hasGoogleOAuth && (
              <button
                onClick={() => signIn('google', { callbackUrl })}
                className="w-full py-2.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors text-gray-700"
              >
                <Icon.Globe className="w-4 h-4" /> Continue with Google
              </button>
            )}
            {hasGitHubOAuth && (
              <button
                onClick={() => signIn('github', { callbackUrl })}
                className="w-full py-2.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors text-gray-700"
              >
                <Icon.Code className="w-4 h-4" /> Continue with GitHub
              </button>
            )}
          </div>
        )}

        <div className="relative mb-5">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
          <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-gray-400">or sign in with email</span></div>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        <form onSubmit={handleCredentialsSignIn} className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
          >
            {isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-5 text-center">
          New here?{' '}
          <Link href="/auth/signup" className="text-blue-600 hover:text-blue-700 font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
