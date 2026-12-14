import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import './AuthLayout.css';

const AUTH_HIGHLIGHTS = [
  '6-Axis Skill Matrix',
  'Balanced Squads',
  'Collaborative Workspace',
];

export function AuthLayout({ title, subtitle, children, footerText, footerLinkText, footerTo }) {
  return (
    <div className="min-h-screen bg-[#050907] text-[#F5F7F2] flex flex-col justify-between relative overflow-hidden">
      {/* Subtle radial glow & grid */}
      <div className="absolute inset-0 forge-grid-bg opacity-45 pointer-events-none" />
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[640px] h-[420px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(198, 244, 91, 0.09) 0%, rgba(5, 9, 7, 0) 70%)',
        }}
      />

      {/* Top bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-14 flex items-center justify-between">
        <Logo to="/" size="md" />
        <Link
          to="/"
          className="text-xs sm:text-sm text-[#A1AAA1] hover:text-[#F5F7F2] transition-colors"
        >
          Back to Home
        </Link>
      </header>

      {/* Center Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 lg:py-3">
        <div className="w-full max-w-md lg:max-w-4xl">
          <div className="auth-card-shell">
            <div className="auth-card__border" aria-hidden="true" />

            <div className="auth-card p-6 sm:p-8 lg:px-9 lg:py-7">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 lg:items-center">
                {/* Left Column: Heading, Highlights & Switch Link */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-4 lg:space-y-5">
                  <div>
                    <h1
                      className="text-2xl sm:text-3xl font-light tracking-tight text-[#F5F7F2]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {title}
                    </h1>
                    <p className="text-sm text-[#A1AAA1] mt-2 leading-relaxed">{subtitle}</p>

                    <ul className="mt-4 flex flex-wrap lg:flex-col gap-x-4 gap-y-2 lg:gap-y-2.5">
                      {AUTH_HIGHLIGHTS.map((item) => (
                        <li
                          key={item}
                          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#F5F7F2]"
                        >
                          <span className="auth-check-badge" aria-hidden="true">
                            <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
                              <path
                                fillRule="evenodd"
                                d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Desktop Switch Link */}
                  <div className="hidden lg:block pt-4 border-t border-white/10 text-sm text-[#A1AAA1]">
                    {footerText}{' '}
                    <Link
                      to={footerTo}
                      className="text-[#C6F45B] hover:text-[#d3f87b] font-medium transition-colors"
                    >
                      {footerLinkText}
                    </Link>
                  </div>
                </div>

                <hr className="auth-card-line lg:hidden" />

                {/* Right Column: Form */}
                <div className="lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-8">
                  {children}
                </div>

                {/* Mobile Switch Link */}
                <div className="lg:hidden space-y-4">
                  <hr className="auth-card-line" />
                  <div className="text-center text-sm text-[#A1AAA1]">
                    {footerText}{' '}
                    <Link
                      to={footerTo}
                      className="text-[#C6F45B] hover:text-[#d3f87b] font-medium transition-colors"
                    >
                      {footerLinkText}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-[#68736A] mt-3">
            Frontend demonstration flow · No real account data is stored.
          </p>
        </div>
      </main>

      <footer className="relative z-10 py-4 lg:py-3 text-center text-xs text-[#68736A]">
        GuildForge — The Lime Forge Design System
      </footer>
    </div>
  );
}
