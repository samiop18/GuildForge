import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { EyeIcon, ArrowRightIcon } from '../components/common/Icons';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [forgotNotice, setForgotNotice] = useState(false);

  function validate() {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    return nextErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      navigate('/dashboard');
    }
  }

  return (
    <AuthLayout
      title={
        <>
          Welcome back to <span className="text-[#C6F45B]">GuildForge</span>
        </>
      }
      subtitle="Sign in to access your developer squad, synergy matches, and active workspaces."
      footerText="New to GuildForge?"
      footerLinkText="Create an account"
      footerTo="/signup"
    >
      <form onSubmit={handleSubmit} noValidate className="p-10 space-y-4 lg:space-y-3">
        {/* Email */}
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[#A1AAA1] mb-1.5">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="arjun@guildforge.dev"
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email}</p>}
        </div>

        {/* Password */}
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

        {/* Remember & Forgot */}
        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#A1AAA1] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-[#0B100D] accent-[#C6F45B]"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => setForgotNotice((prev) => !prev)}
            className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {forgotNotice && (
          <div className="rounded-lg bg-[#151E17] border border-[#C6F45B]/25 px-3 py-2 text-xs text-[#A1AAA1]">
            Demo mode: enter any valid email and 6+ character password to preview the dashboard.
          </div>
        )}

        <button
          type="submit"
          className="auth-primary-btn w-full py-2.5 px-5 text-sm inline-flex items-center justify-center gap-2 mt-2 cursor-pointer"
        >
          <span>Sign In</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>

        <SocialAuthButtons onPreviewAuth={() => navigate('/dashboard')} />
      </form>
    </AuthLayout>
  );
}
