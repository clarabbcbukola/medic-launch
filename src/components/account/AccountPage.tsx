
import React, { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useMedicAuth } from '../../contexts/AuthContext';

interface AccountPageProps {
  onBack: () => void;
}

export function AccountPage({ onBack }: AccountPageProps) {
  const {
    user,
    profile,
    loading,
    emailVerified,
    signUp,
    signIn,
    signOutAccount,
    resetPassword,
    resendVerification,
    refreshProfile,
  } = useMedicAuth();

  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const runAction = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage('');
    setError('');

    try {
      await action();
    } catch (err) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String(err.code)
          : '';

      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'This email already has an account. Please sign in.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/invalid-credential': 'The email or password is incorrect.',
        'auth/weak-password': 'Choose a stronger password of at least 8 characters.',
        'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
        'auth/network-request-failed': 'Network error. Check your internet connection.',
        'permission-denied': 'Your account could not be saved. Please contact support.',
        'firestore/permission-denied': 'Your account could not be saved. Please contact support.',
      };

      setError(
        messages[code] ||
        (err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (mode === 'signup') {
      if (displayName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }

      if (password.length < 8) {
        setError('Use a password with at least 8 characters.');
        return;
      }

      await runAction(async () => {
        await signUp(email, password, displayName);
        setMessage('Your account has been created. Please check your email for a verification link.');
      });
      return;
    }

    if (mode === 'signin') {
      await runAction(() => signIn(email, password));
      return;
    }

    await runAction(async () => {
      await resetPassword(email);
      setMessage('If an account exists for this email, a password reset link will be sent.');
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-[var(--ml-text-muted)]">Loading account...</p>
      </div>
    );
  }

  if (user) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--ml-text-muted)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <section className="rounded-3xl border border-[var(--ml-border)] bg-[var(--ml-surface)] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--ml-accent-soft)] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[var(--ml-accent-strong)]" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Your Medic Launch Account</h1>
              <p className="text-xs text-[var(--ml-text-muted)]">One account across Medic Launch</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--ml-bg)] p-4 space-y-2">
            <p className="font-semibold">{profile?.displayName || user.displayName || 'Medic Launch User'}</p>
            <p className="text-sm text-[var(--ml-text-muted)]">{user.email}</p>
            <p className="text-xs text-[var(--ml-text-muted)]">
              Account role: <strong>{profile?.role || 'Loading profile'}</strong>
            </p>
            <p className="text-xs text-[var(--ml-text-muted)]">
              Verification: <strong>{profile?.verificationStatus || 'Not available'}</strong>
            </p>
            <p className="text-xs text-[var(--ml-text-muted)]">
              Account status: <strong>{profile?.accountStatus || 'Unknown'}</strong>
            </p>
          </div>

          {!emailVerified && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-50 dark:bg-amber-950/20 p-4 space-y-3">
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Verify your email address
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Check your inbox and follow the verification link before using account-protected services.
              </p>
              <button
                disabled={busy}
                onClick={() => runAction(resendVerification)}
                className="rounded-xl px-4 py-2 bg-amber-600 text-white text-xs font-bold disabled:opacity-50"
              >
                Resend verification email
              </button>
              <button
                disabled={busy}
                onClick={() => runAction(refreshProfile)}
                className="ml-2 rounded-xl px-4 py-2 border border-amber-500/40 text-xs font-bold disabled:opacity-50"
              >
                I've verified my email
              </button>
            </div>
          )}

          {emailVerified && (
            <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              Email address verified
            </div>
          )}

          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button
            disabled={busy}
            onClick={() => runAction(signOutAccount)}
            className="w-full min-h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold disabled:opacity-50"
          >
            Sign out
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <button
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--ml-text-muted)]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <section className="rounded-3xl border border-[var(--ml-border)] bg-[var(--ml-surface)] p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-[var(--ml-accent-soft)] flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-[var(--ml-accent-strong)]" />
          </div>
          <h1 className="text-2xl font-bold font-display">Medic Launch Account</h1>
          <p className="text-sm text-[var(--ml-text-muted)] mt-2">
            One secure account for your healthcare services.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-6">
          {(['signin', 'signup', 'reset'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setMode(item);
                setMessage('');
                setError('');
              }}
              className={`min-h-10 rounded-xl text-xs font-bold ${
                mode === item
                  ? 'bg-[var(--ml-accent)] text-white'
                  : 'bg-[var(--ml-bg)] text-[var(--ml-text-muted)]'
              }`}
            >
              {item === 'signin' ? 'Sign in' : item === 'signup' ? 'Create account' : 'Reset password'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold">Full name</span>
              <span className="relative block">
                <UserRound className="absolute left-3 top-3 w-4 h-4 text-[var(--ml-text-muted)]" />
                <input
                  required
                  autoComplete="name"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="w-full min-h-11 pl-10 pr-3 rounded-xl border border-[var(--ml-border)] bg-[var(--ml-bg)] text-sm"
                  placeholder="Your full name"
                />
              </span>
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold">Email address</span>
            <span className="relative block">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-[var(--ml-text-muted)]" />
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full min-h-11 pl-10 pr-3 rounded-xl border border-[var(--ml-border)] bg-[var(--ml-bg)] text-sm"
                placeholder="you@example.com"
              />
            </span>
          </label>

          {mode !== 'reset' && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold">Password</span>
              <span className="relative block">
                <LockKeyhole className="absolute left-3 top-3 w-4 h-4 text-[var(--ml-text-muted)]" />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full min-h-11 pl-10 pr-11 rounded-xl border border-[var(--ml-border)] bg-[var(--ml-bg)] text-sm"
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-3 text-[var(--ml-text-muted)]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </span>
            </label>
          )}

          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-12 rounded-xl bg-[var(--ml-accent)] hover:bg-[var(--ml-accent-strong)] text-white text-sm font-bold disabled:opacity-50"
          >
            {busy
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create my account'
                : mode === 'reset'
                  ? 'Send password reset link'
                  : 'Sign in securely'}
          </button>
        </form>

        <p className="text-[11px] text-center text-[var(--ml-text-muted)] mt-5">
          New accounts begin as patient accounts. Pharmacy and pharmacist privileges require separate verification and approval.
        </p>
      </section>
    </div>
  );
}
