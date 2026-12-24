import React from 'react';
import './Loaders.css';

/**
 * UI Component 1: Three pulsing Lime Forge bubbles.
 */
export function BubbleLoader({ size = 'md', className = '' }) {
  return (
    <div
      className={`gf-bubble-loader gf-bubble-loader--${size} ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div className="gf-bubble-loader__dot" />
      <div className="gf-bubble-loader__dot" />
      <div className="gf-bubble-loader__dot" />
    </div>
  );
}

/**
 * UI Component 2: Three staggered Lime Forge geometric diamonds.
 */
export function DiamondLoader({ size = 'md', className = '' }) {
  return (
    <div
      className={`gf-diamond-loader gf-diamond-loader--${size} ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div className="gf-diamond-loader__item" />
      <div className="gf-diamond-loader__item gf-diamond-loader__item--middle" />
      <div className="gf-diamond-loader__item" />
    </div>
  );
}

/**
 * UI Component 3: Five-circle staggered pulse wave.
 */
export function PulseWaveLoader({ size = 'md', className = '' }) {
  return (
    <div
      className={`gf-wave-loader gf-wave-loader--${size} ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div className="gf-wave-loader__circle" />
      <div className="gf-wave-loader__circle" />
      <div className="gf-wave-loader__circle" />
      <div className="gf-wave-loader__circle" />
      <div className="gf-wave-loader__circle" />
    </div>
  );
}

/**
 * UI Component 4: Five-dot orbital spinner (supports lime or dark-on-lime tones).
 */
export function OrbitSpinner({ size = 'md', tone = 'lime', className = '' }) {
  return (
    <div
      className={`gf-orbit-spinner gf-orbit-spinner--${size} ${
        tone === 'dark' ? 'gf-orbit-spinner--dark' : ''
      } ${className}`}
      role="status"
      aria-label="Loading"
    >
      <div />
      <div />
      <div />
      <div />
      <div />
    </div>
  );
}

/**
 * Unified dark-surface loading panel pairing a themed loader with optional copy.
 */
export function ForgeLoadingPanel({
  variant = 'diamond',
  size = 'md',
  title = 'Loading...',
  subtitle = '',
  className = '',
}) {
  const renderLoader = () => {
    switch (variant) {
      case 'bubble':
        return <BubbleLoader size={size} />;
      case 'wave':
        return <PulseWaveLoader size={size} />;
      case 'orbit':
        return <OrbitSpinner size={size} />;
      case 'diamond':
      default:
        return <DiamondLoader size={size} />;
    }
  };

  return (
    <div
      className={`forge-card rounded-2xl px-6 py-10 flex flex-col items-center justify-center text-center gap-4 ${className}`}
    >
      {renderLoader()}
      {(title || subtitle) && (
        <div className="space-y-1">
          {title && <div className="text-sm font-medium text-[#F5F7F2]">{title}</div>}
          {subtitle && <div className="text-xs text-[#A1AAA1]">{subtitle}</div>}
        </div>
      )}
    </div>
  );
}
