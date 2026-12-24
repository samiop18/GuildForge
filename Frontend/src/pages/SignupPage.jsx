import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { UniversitySelector } from '../components/common/UniversitySelector';
import { GenderSelect } from '../components/common/GenderSelect';
import { OrbitSpinner } from '../components/common/Loaders';
import { EyeIcon, ArrowRightIcon } from '../components/common/Icons';
import { useGuildForge } from '../context/GuildForgeContext';

export function SignupPage() {
  const navigate = useNavigate();
  const { isAuthenticated, registerUser } = useGuildForge();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    username: '',
    gender: 'others',
    universityId: '',
    university: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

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
    if (!form.username.trim()) {
      nextErrors.username = 'Username is required.';
    } else if (!/^[a-zA-Z0-9_-]{3,39}$/.test(form.username.trim())) {
      nextErrors.username = 'Use 3–39 letters, numbers, hyphens, or underscores.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (
      form.password.length < 8 ||
      !/[a-zA-Z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      nextErrors.password = 'Use at least 8 characters with both a letter and a number.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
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
      await registerUser({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        username: form.username.trim(),
        gender: form.gender,
        ...(form.universityId ? { universityId: form.universityId } : {}),
        ...(form.university.trim() ? { university: form.university.trim() } : {}),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const fieldErrors = {};
        err.errors.forEach((item) => {
          if (item.field) fieldErrors[item.field] = item.message;
        });
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
      }
      setServerError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={
        <>
          Forge your <span className="text-[#C6F45B]">developer</span> profile
        </>
      }
      subtitle="Create a GuildForge account to showcase your skill matrix, discover builders, and form squads."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerTo="/login"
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
              htmlFor="signup-username"
              className="block text-xs font-medium text-[#A1AAA1] mb-1.5"
            >
              Username
            </label>
            <input
              id="signup-username"
              type="text"
              value={form.username}
              onChange={(e) => updateField('username', e.target.value)}
              placeholder="arjun_dev"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
              aria-invalid={Boolean(errors.username)}
            />
            {errors.username && <p className="text-xs text-red-400 mt-1">{errors.username}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-3.5">
          <GenderSelect
            id="signup-gender"
            label="Gender"
            value={form.gender}
            onChange={(val) => updateField('gender', val)}
          />

          <UniversitySelector
            id="signup-university"
            label="University (Optional)"
            universityId={form.universityId}
            universityName={form.university}
            onChange={({ universityId, university }) =>
              setForm((prev) => ({ ...prev, universityId, university }))
            }
            placeholder="Search or enter university"
            inputClassName="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 lg:py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none transition-colors"
          />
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
                placeholder="8+ chars, letters & numbers"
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
          disabled={submitting}
          className="auth-primary-btn w-full py-2.5 px-5 text-sm inline-flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-60"
        >
          {submitting ? (
            <>
              <OrbitSpinner size="xs" tone="dark" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRightIcon className="w-4 h-4" />
            </>
          )}
        </button>

        <SocialAuthButtons mode="login" redirect="/dashboard" disabled={submitting} />
      </form>
    </AuthLayout>
  );
}
