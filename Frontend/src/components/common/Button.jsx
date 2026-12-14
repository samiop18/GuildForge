import React from 'react';
import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-[#C6F45B] text-[#050907] font-medium hover:bg-[#d3f87b] active:bg-[#A8D83E] shadow-[0_0_24px_-6px_rgba(198,244,91,0.45)] border border-[#C6F45B]',
  secondary:
    'bg-[#101812] text-[#F5F7F2] border border-white/15 hover:border-[#C6F45B]/50 hover:bg-[#151E17]',
  ghost:
    'bg-transparent text-[#A1AAA1] hover:text-[#F5F7F2] hover:bg-white/5 border border-transparent',
  outlineLime:
    'bg-transparent text-[#C6F45B] border border-[#C6F45B]/40 hover:bg-[#C6F45B]/10 hover:border-[#C6F45B]',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm rounded-xl gap-2.5',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
  } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
