import React from 'react';

const TONE_CLASSES = {
  lime: 'bg-[#C6F45B]/12 text-[#C6F45B] border-[#C6F45B]/30',
  neutral: 'bg-white/[0.04] text-[#A1AAA1] border-white/10',
  elevated: 'bg-[#151E17] text-[#F5F7F2] border-white/10',
  muted: 'bg-transparent text-[#68736A] border-white/10',
};

export function Badge({ children, tone = 'neutral', className = '', dot = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs border tracking-wide ${TONE_CLASSES[tone] || TONE_CLASSES.neutral
        } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${tone === 'lime' ? 'bg-[#C6F45B]' : 'bg-[#A1AAA1]'
            }`}
        />
      )}
      {children}
    </span>
  );
}
