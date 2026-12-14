import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { EyeIcon, ArrowRightIcon } from '../components/common/Icons';

export function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    githubid: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    const nextErrors = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.githubid.trim()) {
      nextErrors.githubid = 'GitHub ID is required.';
    } else if (!/^[a-zA-Z0-9_-]{3,39}$/.test(form.githubid)) {
      nextErrors.githubid = 'Use 3–39 letters, numbers, hyphens, or underscores.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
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
          Forge your <span className="text-[#C6F45B]">developer</span> profile
        </>
      }
      subtitle="Create a GuildForge demo account to explore AI matchmaking and balanced squad formation."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="p-10 space-y-4 lg:space-y-3">
        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-[#A1AAA1] mb-1.5">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="Arjun Mehta"
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 lg:gap-3">
          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-medium text-[#A1AAA1] mb-1.5"
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="arjun@dev.io"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label
              htmlFor="signup-githubid"
              className="block text-xs font-medium text-[#A1AAA1] mb-1.5"
            >
              Github ID
            </label>
            <input
              id="signup-githubid"
              type="text"
              value={form.githubid}
              onChange={(e) => updateField('githubid', e.target.value)}
              placeholder="arjun_dev"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
              aria-invalid={Boolean(errors.githubid)}
            />
            {errors.githubid && <p className="text-xs text-red-400 mt-1">{errors.githubid}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-3">
          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-medium text-[#A1AAA1] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-3.5 pr-10 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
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
            {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-medium text-[#A1AAA1] mb-1.5"
            >
              Confirm password
            </label>
            <div className="relative">
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-3.5 pr-10 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
                aria-invalid={Boolean(errors.confirmPassword)}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68736A] hover:text-[#F5F7F2] transition-colors cursor-pointer"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                <EyeIcon open={showConfirm} className="w-4 h-4" />
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="auth-primary-btn w-full py-2.5 px-5 text-sm inline-flex items-center justify-center gap-2 mt-2 cursor-pointer"
        >
          <span>Create Account</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>

        <SocialAuthButtons onPreviewAuth={() => navigate('/dashboard')} />
      </form>
    </AuthLayout>
  );
}
