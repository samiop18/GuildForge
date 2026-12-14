import React from 'react';
import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', showWordmark = true, className = '' }) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  const content = (
    <span className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
      <span
        className={`${iconSizes[size] || iconSizes.md} shrink-0 relative flex items-center justify-center rounded-lg bg-[#101812] border border-white/10 group-hover:border-[#C6F45B]/50 transition-colors duration-200`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          aria-hidden="true"
        >
          {/* Outer hexagonal forge frame */}
          <path
            d="M16 3L27.5 9.5V22.5L16 29L4.5 22.5V9.5L16 3Z"
            stroke="#F5F7F2"
            strokeOpacity="0.85"
            strokeWidth="1.5"
          />
          {/* Inner interlocking anvil / spark geometry */}
          <path
            d="M10.5 13L16 9.8L21.5 13V18.5L16 21.8L10.5 18.5V13Z"
            stroke="#C6F45B"
            strokeWidth="1.6"
            fill="#C6F45B"
            fillOpacity="0.14"
          />
          {/* Core lime node */}
          <circle cx="16" cy="15.8" r="2.2" fill="#C6F45B" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSizes[size] || textSizes.md} font-medium tracking-tight text-[#F5F7F2]`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Guild<span className="text-[#C6F45B]">Forge</span>
        </span>
      )}
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} className="inline-flex items-center rounded-lg focus-visible:outline-[#C6F45B]">
      {content}
    </Link>
  );
}
