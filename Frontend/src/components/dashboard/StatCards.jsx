import React from 'react';
import { DASHBOARD_STATS } from '../../data/mockData';
import './StatCards.css';

export function StatCards() {
  return (
    <section aria-label="Platform statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      {DASHBOARD_STATS.map((stat) => (
        <div key={stat.id} className="stat-ticket-wrapper">
          <div className="stat-ticket flex flex-col justify-between">
            <div className="stat-ticket-main p-5">
              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A1AAA1]">
                    {stat.label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#C6F45B] border border-[#C6F45B]/50 bg-[#C6F45B]/10">
                    {stat.accent ? 'Live Fit' : 'Sample'}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-3 pt-1">
                  <span
                    className={`text-3xl sm:text-4xl font-bold tracking-tight ${
                      stat.accent ? 'stat-ticket-value-accent' : 'stat-ticket-value'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {stat.value}
                  </span>
                  <span className="text-xs font-mono text-[#C6F45B]/90">{stat.delta}</span>
                </div>
              </div>
            </div>

            <div className="stat-ticket-stub px-5 py-3 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#68736A] truncate">{stat.note}</span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  stat.accent
                    ? 'bg-[#C6F45B] shadow-[0_0_10px_rgba(198,244,91,0.8)]'
                    : 'bg-[#C6F45B]/60'
                }`}
              />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
