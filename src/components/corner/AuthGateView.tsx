import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { ArrowLeft, AlertCircle, Target, Loader2 } from 'lucide-react';
import { auth, googleProvider } from '../../lib/firebase';

interface AuthGateViewProps {
  onBack: () => void;
  onDemoSignIn: (email: string) => void;
}

function getFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Sign-in domain "${host}" is not authorized yet in Firebase Console. Go to Authentication → Settings → Authorized domains and add "${host}".`;
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing. Try again when ready.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication → Sign-in method, or continue with Google.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Double-check your credentials or create an account.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Switch to Sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/network-request-failed':
      return 'Network request failed. Check your connection and try again.';
    default:
      if (err instanceof Error && err.message) return err.message;
      return 'Could not sign in right now. Please try again.';
  }
}

export function AuthGateView({ onBack, onDemoSignIn }: AuthGateViewProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState<'google' | 'email' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    setLoading('google');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setLoading('email');
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        if (name.trim()) {
          await updateProfile(cred.user, {
            displayName: name.trim().slice(0, 60),
          });
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0F11] text-[#F4F5F7] flex flex-col">
      <header className="max-w-6xl w-full mx-auto px-5 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9CA3AF] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-[#E63946] flex items-center justify-center">
            <Target className="w-3.5 h-3.5 text-white stroke-[2.5]" />
          </span>
          <span className="text-[15px] font-extrabold tracking-tight">
            Corner<span className="text-[#E63946]">AI</span>
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-[#17191D] border border-[#262A31] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/50">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            {mode === 'signup' ? 'Create your fighter account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-1.5">
            {mode === 'signup'
              ? 'Save your Form Score history, breakdowns, and drills.'
              : 'Sign in to open your CornerAI dashboard.'}
          </p>

          {error && (
            <div className="mt-5 p-3.5 rounded-xl bg-[#F87171]/10 border border-[#F87171]/35 flex items-start gap-2.5 text-sm text-[#FCA5A5]">
              <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <span className="leading-snug">{error}</span>
            </div>
          )}

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading !== null}
            className="mt-6 w-full h-12 rounded-full bg-white hover:bg-[#F3F4F6] text-[#0E0F11] text-sm font-bold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
          >
            {loading === 'google' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            )}
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-[#6B7280] uppercase tracking-wider font-semibold">
            <span className="h-px flex-1 bg-[#262A31]" />
            or email
            <span className="h-px flex-1 bg-[#262A31]" />
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Fighter name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0E0F11] border border-[#262A31] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#E63946]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gym.com"
                autoComplete="email"
                className="w-full h-11 px-3.5 rounded-xl bg-[#0E0F11] border border-[#262A31] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#E63946]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete={
                  mode === 'signup' ? 'new-password' : 'current-password'
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#0E0F11] border border-[#262A31] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#E63946]"
              />
            </div>

            <button
              type="submit"
              disabled={loading !== null}
              className="w-full h-12 mt-2 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading === 'email' && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              {mode === 'signup' ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-[#9CA3AF]">
            {mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className="text-white font-semibold hover:text-[#E63946] transition-colors"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                New to CornerAI?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="text-white font-semibold hover:text-[#E63946] transition-colors"
                >
                  Create account
                </button>
              </>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-[#262A31] text-center">
            <button
              type="button"
              onClick={() => onDemoSignIn(email.trim() || 'demo@cornerai.app')}
              className="text-xs font-medium text-[#6B7280] hover:text-[#9CA3AF] underline underline-offset-4 transition-colors"
            >
              Continue with local demo session
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
