import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import { Button } from '../components/common/Button';
import { ArrowRightIcon } from '../components/common/Icons';
import { RetroTvStage } from '../components/common/RetroTvStage';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#050907] text-[#F5F7F2] flex flex-col justify-between relative overflow-hidden">
      {/* Subtle radial glow & grid */}
      <div className="absolute inset-0 forge-grid-bg opacity-45 pointer-events-none" />
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(198, 244, 91, 0.1) 0%, rgba(5, 9, 7, 0) 68%)',
        }}
      />

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo to="/" size="md" />
        <Link
          to="/dashboard"
          className="text-xs sm:text-sm text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
        >
          Open Dashboard
        </Link>
      </header>

      {/* Main 404 Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-10 text-center">
        <RetroTvStage screenText="NOT FOUND" backdropChars={['4', '0', '4']} />

        <div className="max-w-md space-y-4 mt-2">
          <h1
            className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Signal Lost — <span className="text-[#C6F45B]">Page Not Found</span>
          </h1>
          <p className="text-sm text-[#A1AAA1] leading-relaxed">
            The route you requested isn&apos;t tuned to any active GuildForge workspace or squad.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Button variant="primary" size="md" to="/">
              <span>Back to Home</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Button>
            <Button variant="secondary" size="md" to="/dashboard">
              Go to Dashboard
            </Button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-[#68736A]">
        GuildForge — The Lime Forge Design System
      </footer>
    </div>
  );
}
