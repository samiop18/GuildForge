import React from 'react';
import { CORE_FEATURES } from '../../data/mockData';
import { Badge } from '../common/Badge';

function FeatureGeometricIcon({ id }) {
  switch (id) {
    case 'matchmaking':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
          <circle cx="10" cy="10" r="3.5" stroke="#C6F45B" strokeWidth="1.5" />
          <circle cx="22" cy="22" r="3.5" stroke="#F5F7F2" strokeWidth="1.5" />
          <path d="M13 12L19 20" stroke="#C6F45B" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
          <circle cx="22" cy="10" r="2" fill="#C6F45B" fillOpacity="0.5" />
        </svg>
      );
    case 'matrix':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
          <polygon
            points="16,4 26,10 26,22 16,28 6,22 6,10"
            stroke="#F5F7F2"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          <polygon
            points="16,8 22,12 21,20 16,23 10,19 11,12"
            fill="#C6F45B"
            fillOpacity="0.18"
            stroke="#C6F45B"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'complementary':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
          <rect x="5" y="7" width="10" height="10" rx="2" stroke="#F5F7F2" strokeWidth="1.5" />
          <rect
            x="17"
            y="15"
            width="10"
            height="10"
            rx="2"
            stroke="#C6F45B"
            strokeWidth="1.5"
            fill="#C6F45B"
            fillOpacity="0.15"
          />
          <path d="M15 12H19V15" stroke="#C6F45B" strokeWidth="1.4" />
        </svg>
      );
    case 'squads':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
          <circle cx="16" cy="9" r="3" stroke="#C6F45B" strokeWidth="1.5" />
          <circle cx="8.5" cy="21" r="3" stroke="#F5F7F2" strokeWidth="1.5" />
          <circle cx="23.5" cy="21" r="3" stroke="#F5F7F2" strokeWidth="1.5" />
          <path d="M14 11.5L10 18.5M18 11.5L22 18.5M11.5 21H20.5" stroke="#C6F45B" strokeOpacity="0.6" strokeWidth="1.3" />
        </svg>
      );
    case 'projects':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
          <rect x="5" y="6" width="22" height="20" rx="3" stroke="#F5F7F2" strokeOpacity="0.7" strokeWidth="1.4" />
          <path d="M5 12H27" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" />
          <circle cx="9.5" cy="9" r="1.2" fill="#C6F45B" />
          <rect x="9" y="16" width="14" height="3" rx="1.5" fill="#C6F45B" fillOpacity="0.7" />
          <rect x="9" y="21" width="9" height="2.5" rx="1.25" fill="#A1AAA1" fillOpacity="0.4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6" aria-hidden="true">
          <path
            d="M11 11L6 16L11 21M21 11L26 16L21 21M18 8L14 24"
            stroke="#C6F45B"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-28 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6F45B] mb-3">
              Core Capabilities
            </div>
            <h2
              className="text-3xl sm:text-4xl font-light tracking-tight text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Built for builders who ship <span className="text-[#C6F45B]">together</span>.
            </h2>
          </div>
          <p className="text-sm text-[#A1AAA1] max-w-md">
            Every surface in GuildForge is engineered to reduce team formation friction and amplify
            complementary technical velocity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_FEATURES.map((feature) => (
            <div key={feature.id} className="forge-card rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-[#151E17] border border-white/10 flex items-center justify-center">
                  <FeatureGeometricIcon id={feature.id} />
                </div>
                <Badge tone="neutral">{feature.tag}</Badge>
              </div>
              <h3 className="text-base font-medium text-[#F5F7F2]">{feature.title}</h3>
              <p className="text-sm text-[#A1AAA1] leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
