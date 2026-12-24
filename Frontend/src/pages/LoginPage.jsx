import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { OrbitSpinner } from '../components/common/Loaders';
import { EyeIcon, ArrowRightIcon } from '../components/common/Icons';
import { useGuildForge } from '../context/GuildForgeContext';
import { authService } from '../services/auth.service';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loginUser } = useGuildForge();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(() => searchParams.get('oauthError') || '');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStatus, setForgotStatus] = useState('');

  const targetRoute = location.state?.from || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(targetRoute, { replace: true });
    }
  }, [isAuthenticated, navigate, targetRoute]);

  function validate() {
    const nextErrors = {};
    if (!identifier.trim()) {
      nextErrors.identifier = 'Email or username is required.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await loginUser({ identifier: identifier.trim(), password });
      navigate(targetRoute, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotSubmit() {
    setForgotStatus('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())) {
      setForgotStatus('Enter your account email in the field above first.');
      return;
    }
    try {
      const res = await authService.forgotPassword(identifier.trim());
      setForgotStatus(res.message);
    } catch (err) {
      setForgotStatus(err.message || 'Unable to process password reset.');
    }
  }

  return (
    <AuthLayout
      title={
        <>
          Welcome back to <span className="text-[#C6F45B]">GuildForge</span>
        </>
      }
      subtitle="Sign in to access your developer squad, skill matrix, and active workspaces."
      footerText="New to GuildForge?"
      footerLinkText="Create an account"
      footerTo="/signup"
    >
      <form onSubmit={handleSubmit} noValidate className="py-1 space-y-4 lg:space-y-3.5">
        {serverError && (
          <div
            role="alert"
            className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-300"
          >
            {serverError}
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[#A1AAA1] mb-1.5">
            Email or username
          </label>
          <input
            id="login-email"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="arjun@guildforge.dev or arjun_dev"
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
            aria-invalid={Boolean(errors.identifier)}
          />
          {errors.identifier && <p className="text-xs text-red-400 mt-1.5">{errors.identifier}</p>}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-medium text-[#A1AAA1] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-3.5 pr-10 py-2.5 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68736A] hover:text-[#F5F7F2] transition-colors cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <EyeIcon open={showPassword} className="w-4 h-4" />
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400 mt-1.5">{errors.password}</p>}
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#A1AAA1] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-[#0B100D] accent-[#C6F45B]"
            />
            <span>Keep me signed in</span>
          </label>

          <button
            type="button"
            onClick={() => setForgotOpen((prev) => !prev)}
            className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {forgotOpen && (
          <div className="rounded-lg bg-[#151E17] border border-[#C6F45B]/25 px-3 py-2.5 text-xs text-[#A1AAA1] space-y-2">
            <p>Enter your registered email address above and request a password reset token.</p>
            <button
              type="button"
              onClick={handleForgotSubmit}
              className="text-[#C6F45B] hover:underline font-medium cursor-pointer"
            >
              Generate Reset Token
            </button>
            {forgotStatus && <p className="text-[#F5F7F2]">{forgotStatus}</p>}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="auth-primary-btn w-full py-2.5 px-5 text-sm inline-flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-60"
        >
          {submitting ? (
            <>
              <OrbitSpinner size="xs" tone="dark" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRightIcon className="w-4 h-4" />
            </>
          )}
        </button>

        <SocialAuthButtons mode="login" redirect={targetRoute} disabled={submitting} />
      </form>
    </AuthLayout>
  );
}
