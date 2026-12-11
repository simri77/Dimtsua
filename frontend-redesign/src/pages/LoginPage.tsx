import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { BrandLogo } from '../components/BrandLogo';
import { FadeInUp, PageTransition } from '../components/MotionPrimitives';

type AuthMode = 'login' | 'register';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, currentUser, login, register, logout, t } =
    useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUsername = username.trim();
    if (cleanUsername.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result =
      mode === 'login'
        ? await login(cleanUsername, password)
        : await register(cleanUsername, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Authentication failed.');
      return;
    }

    navigate(redirectFrom || '/follow-up', { replace: true });
  };

  return (
    <PageTransition className="bg-[#F4EFF8] dark:bg-[#17121F] py-12 sm:py-16">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <FadeInUp>
          <div className="rounded-[2rem] bg-white dark:bg-[#2B2036] border border-[#E8DDF1] dark:border-[#A98BCB]/25 hv-card-shadow overflow-hidden">
            {/* Purple Header Band with Brand Emblem */}
            <div className="hv-dark-editorial px-6 sm:px-8 py-8 text-white text-center">
              <div className="flex justify-center">
                <BrandLogo size="xl" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#D6B879]">
                {t.brandName} · {t.brandEthiopic}
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
                {isAuthenticated
                  ? 'Account Active'
                  : mode === 'login'
                    ? 'Sign In to Follow Up'
                    : 'Create a Follow-Up Account'}
              </h1>
              <p className="mt-2 text-sm text-[#E8DDF1]/90 leading-relaxed max-w-md mx-auto">
                Sign in securely to view and update private Follow Up support requests. All other public resources remain open without an account.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {redirectFrom === '/follow-up' && !isAuthenticated && (
                <div
                  role="note"
                  className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#A98BCB]/50 p-4 text-sm text-[#30243C] dark:text-[#F8F5FA] flex items-start gap-2.5"
                >
                  <Lock
                    className="h-4 w-4 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Follow Up access is protected. Please sign in or create an account to check your Reference Code and Unique User ID.
                  </span>
                </div>
              )}

              {isAuthenticated && currentUser ? (
                <div className="space-y-5 text-center">
                  <div className="rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/25 p-5 space-y-2">
                    <CheckCircle2
                      className="h-8 w-8 text-[#563477] dark:text-[#D6B879] mx-auto"
                      aria-hidden="true"
                    />
                    <p className="text-base font-bold text-[#30243C] dark:text-[#F8F5FA]">
                      Signed in as {currentUser.username}
                    </p>
                    <p className="text-xs text-[#30243C]/75 dark:text-[#C2B8CB]">
                      Follow Up is now unlocked in the navigation bar.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      to="/follow-up"
                      className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#563477] dark:bg-[#D6B879] text-white dark:text-[#17121F] text-sm font-bold hover:bg-[#30243C] dark:hover:bg-white transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <span>Go to Follow Up</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="min-h-[46px] px-6 py-2.5 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 text-[#30243C] dark:text-[#F8F5FA] text-sm font-semibold hover:bg-[#F4EFF8] dark:hover:bg-[#21192B] transition-colors cursor-pointer"
                    >
                      Log Out
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Mode Switch Tabs */}
                  <div
                    role="tablist"
                    aria-label="Authentication mode"
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#E8DDF1] dark:border-[#A98BCB]/20"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'login'}
                      onClick={() => {
                        setMode('login');
                        setError('');
                      }}
                      className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                        mode === 'login'
                          ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] shadow-sm'
                          : 'text-[#30243C]/80 dark:text-[#C2B8CB] hover:text-[#30243C] dark:hover:text-white'
                      }`}
                    >
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      <span>Log In</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'register'}
                      onClick={() => {
                        setMode('register');
                        setError('');
                      }}
                      className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                        mode === 'register'
                          ? 'bg-[#563477] dark:bg-[#A98BCB] text-white dark:text-[#17121F] shadow-sm'
                          : 'text-[#30243C]/80 dark:text-[#C2B8CB] hover:text-[#30243C] dark:hover:text-white'
                      }`}
                    >
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                      <span>Create Account</span>
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="auth-username"
                        className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                      >
                        Username
                      </label>
                      <input
                        id="auth-username"
                        type="text"
                        required
                        minLength={3}
                        maxLength={32}
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Choose or enter a private username"
                        className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/35 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                      />
                      <p className="mt-1 text-xs text-[#30243C]/65 dark:text-[#C2B8CB]">
                        3–32 characters (letters, numbers, dots, hyphens, or underscores). No email or phone required.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-password"
                        className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          maxLength={128}
                          autoComplete={
                            mode === 'login' ? 'current-password' : 'new-password'
                          }
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full min-h-[46px] pl-3.5 pr-11 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/35 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-[#563477] dark:text-[#C5A9DF] hover:bg-[#F4EFF8] dark:hover:bg-[#2B2036] inline-flex items-center justify-center cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-confirm-password"
                          className="block text-sm font-medium text-[#30243C] dark:text-[#F8F5FA] mb-1.5"
                        >
                          Confirm Password
                        </label>
                        <input
                          id="auth-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          maxLength={128}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter your password"
                          className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-[#E8DDF1] dark:border-[#A98BCB]/30 bg-[#F4EFF8]/35 dark:bg-[#17121F] text-sm text-[#30243C] dark:text-[#F8F5FA] placeholder:text-[#30243C]/50 dark:placeholder:text-[#C2B8CB]/60 focus:bg-white dark:focus:bg-[#17121F] focus:border-[#563477] dark:focus:border-[#A98BCB]"
                        />
                      </div>
                    )}

                    {error && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#F4EFF8] dark:bg-[#21192B] border border-[#563477] dark:border-[#D6B879] p-3 text-sm text-[#30243C] dark:text-[#F8F5FA] flex items-center gap-2"
                      >
                        <AlertCircle
                          className="h-4 w-4 text-[#563477] dark:text-[#D6B879] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#563477] to-[#30243C] dark:from-[#A98BCB] dark:to-[#8B6CB0] text-white dark:text-[#17121F] text-sm font-bold hover:opacity-95 disabled:opacity-60 transition-opacity inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>
                        {submitting
                          ? 'Verifying...'
                          : mode === 'login'
                            ? 'Log In & Unlock Follow Up'
                            : 'Create Account & Continue'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                </>
              )}

              {/* Reassurance Notice: Anonymous Features Remain Open */}
              <div className="pt-4 border-t border-[#E8DDF1] dark:border-[#A98BCB]/20 flex items-start gap-2.5 text-xs text-[#30243C]/75 dark:text-[#C2B8CB] leading-relaxed">
                <ShieldCheck
                  className="h-4 w-4 text-[#563477] dark:text-[#D6B879] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p>
                  Need anonymous support without creating an account?{' '}
                  <Link
                    to="/find-help"
                    className="font-semibold text-[#563477] dark:text-[#C5A9DF] underline"
                  >
                    Find Help
                  </Link>
                  ,{' '}
                  <Link
                    to="/need-help"
                    className="font-semibold text-[#563477] dark:text-[#C5A9DF] underline"
                  >
                    I Need Help
                  </Link>
                  , and{' '}
                  <Link
                    to="/ask-question"
                    className="font-semibold text-[#563477] dark:text-[#C5A9DF] underline"
                  >
                    Ask a Question
                  </Link>{' '}
                  remain completely open without logging in.
                </p>
              </div>
            </div>
          </div>
        </FadeInUp>
      </div>
    </PageTransition>
  );
};
