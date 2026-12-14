import React from 'react';
import { Button } from '../common/Button';
import { ArrowRightIcon } from '../common/Icons';

export function FinalCtaSection() {
  return (
    <section
      id="about"
      className="py-16 sm:py-24 lg:py-32 relative overflow-hidden border-b border-white/10"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(198, 244, 91, 0.08) 0%, rgba(5, 9, 7, 0) 65%)',
        }}
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-7">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101812] border border-white/10 text-xs text-[#A1AAA1]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B]" />
          <span>Ready to Assemble</span>
        </div>

        <h2
          className="text-2xl sm:text-4xl lg:text-5xl font-light tracking-tight text-[#F5F7F2] leading-[1.14]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Your next great project starts with the{' '}
          <span className="text-[#C6F45B]">right people</span>.
        </h2>

        <p className="text-sm sm:text-base text-[#A1AAA1] max-w-xl mx-auto">
          Join developers, designers, and AI engineers forming balanced squads to ship ambitious
          products and hackathon winners.
        </p>

        <div className="pt-2 flex justify-center">
          <Button variant="primary" size="lg" to="/signup" className="w-full sm:w-auto">
            <span>Start Forging Your Squad</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
