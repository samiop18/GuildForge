import React from 'react';
import { LANDING_STEPS } from '../../data/mockData';

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="py-14 sm:py-20 lg:py-28 border-b border-white/10 bg-[#0B100D]/50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-14">
          <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6F45B] mb-3">
            How GuildForge Works
          </div>
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-light tracking-tight text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Three steps from solo idea to <span className="text-[#C6F45B]">balanced squad</span>.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {LANDING_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className={`how-step-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between group ${idx === 2 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-sm text-[#C6F45B] font-bold tracking-wider">
                    {item.step} — {item.title}
                  </span>
                  <span className="w-8 h-8 rounded-lg bg-[#151E17] border border-white/10 flex items-center justify-center text-xs font-mono text-[#A1AAA1] group-hover:border-[#C6F45B]/40 group-hover:text-[#C6F45B] transition-colors">
                    {item.step}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#68736A]">
                <span>{item.metric}</span>
                <span className="w-2 h-2 rounded-full bg-[#C6F45B]/60 group-hover:bg-[#C6F45B] transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
