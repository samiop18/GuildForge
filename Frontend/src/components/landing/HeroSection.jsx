import React from 'react';
import { Button } from '../common/Button';
import { ArrowRightIcon } from '../common/Icons';
import { HeroIllustration } from './HeroIllustration';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {/* Subtle radial lime glow */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:left-1/4 w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] lg:w-[620px] lg:h-[620px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(198, 244, 91, 0.08) 0%, rgba(5, 9, 7, 0) 68%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-7 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101812] border border-white/10 text-xs text-[#A1AAA1]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B]" />
              <span>AI-Driven Developer Matchmaking</span>
            </div>

            <h1
              className="text-[2.15rem] sm:text-5xl lg:text-[3.4rem] xl:text-[3.75rem] font-light tracking-[-0.025em] leading-[1.08] text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Find Your <span className="text-[#C6F45B]">People</span>.
              <br />
              Forge Your <span className="text-[#C6F45B]">Squad</span>.
              <br />
              Build Beyond.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#A1AAA1] leading-relaxed max-w-xl font-normal">
              Stop building projects with incomplete teams. Discover developers with complementary
              skills and create teams that turn ambitious ideas into reality.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-1">
              <Button variant="primary" size="lg" to="/signup" className="w-full sm:w-auto">
                <span>Find Your Squad</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
              <Button variant="secondary" size="lg" to="/dashboard" className="w-full sm:w-auto">
                Explore Developers
              </Button>
            </div>

            <p className="text-xs sm:text-sm text-[#68736A] tracking-wide pt-1">
              Powered by skill intelligence. Built for collaboration.
            </p>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6 w-full max-w-[360px] sm:max-w-[460px] lg:max-w-none mx-auto">
            <HeroIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}
