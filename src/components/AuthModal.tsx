import React, { useEffect, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useHiraya } from '../lib/store';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: 'signup' | 'signin';
}

export function AuthModal({ open, onClose, initialMode = 'signup' }: AuthModalProps) {
  const {
    user,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    isSupabaseLive,
    authError,
    clearAuthError,
  } = useHiraya();
  const [mode, setMode] = useState<'signup' | 'signin'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && user) {
      onClose();
    }
  }, [open, user, onClose]);

  if (!open) return null;

  const activeError = error || authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearAuthError();
    setBusy(true);
    try {
      const res =
        mode === 'signup'
          ? await signUpWithEmail(email, password, displayName)
          : await signInWithEmail(email, password);
      if (res.error) {
        setError(res.error);
      } else {
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    clearAuthError();
    setBusy(true);
    try {
      const res = await signInWithGoogle();
      if (res.error) {
        setError(res.error);
      } else if (!isSupabaseLive) {
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f2744]/30 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hiraya account"
    >
      <div className="glass-modal modal-enter pb-sheet-safe w-full max-w-md rounded-t-3xl p-6 text-[#0f2744] sm:rounded-3xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1758b0]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Save your Keepsake &amp; Letters</span>
            </div>
            <h2 className="font-serif-quote mt-1 text-2xl font-medium">
              {mode === 'signup' ? 'Create your Hiraya' : 'Welcome back'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="neu-icon-btn rounded-full p-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode switch */}
        <div className="neu-well mb-4 grid grid-cols-2 gap-1.5 rounded-2xl p-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              clearAuthError();
            }}
            className={`rounded-xl py-2 ${
              mode === 'signup' ? 'neu-btn-active text-[#14509e]' : 'neu-btn text-[#476582]'
            }`}
          >
            Sign up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              clearAuthError();
            }}
            className={`rounded-xl py-2 ${
              mode === 'signin' ? 'neu-btn-active text-[#14509e]' : 'neu-btn text-[#476582]'
            }`}
          >
            Sign in
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="neu-btn-google flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="my-4 flex items-center gap-3 text-xs text-[#5a7a99]">
          <div className="h-px flex-1 bg-[#1758b0]/15" />
          <span>or with email</span>
          <div className="h-px flex-1 bg-[#1758b0]/15" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <input
              type="text"
              placeholder="Your first name (optional)"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="glass-input w-full rounded-xl px-3.5 py-3 text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#2b7de0]/50 focus:outline-none"
            />
          )}
          <input
            type="email"
            required
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="glass-input w-full rounded-xl px-3.5 py-3 text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#2b7de0]/50 focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (6+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="glass-input w-full rounded-xl px-3.5 py-3 text-[#0f2744] placeholder:text-[#6584a3] focus:border-[#2b7de0]/50 focus:outline-none"
          />

          {activeError && (
            <p className="rounded-lg bg-[#f43f5e]/15 px-3 py-2 text-xs font-medium text-[#9c2a43]">
              {activeError}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="neu-btn-primary w-full rounded-xl py-3 text-sm font-semibold disabled:opacity-60"
          >
            {busy ? 'Please wait…' : mode === 'signup' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {!isSupabaseLive && (
          <p className="mt-3 text-center text-xs text-[#5a7a99]">
            Running in local preview mode — add{' '}
            <code className="font-semibold text-[#1758b0]">VITE_SUPABASE_URL</code> &amp;{' '}
            <code className="font-semibold text-[#1758b0]">VITE_SUPABASE_ANON_KEY</code> in
            Vercel Environment Variables (or local <code className="font-semibold text-[#1758b0]">.env</code>) and redeploy for live Google Sign-In.
          </p>
        )}
      </div>
    </div>
  );
}
