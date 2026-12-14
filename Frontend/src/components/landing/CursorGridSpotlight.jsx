import React, { useEffect, useRef } from 'react';

export function CursorGridSpotlight() {
  const layerRef = useRef(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let targetX = window.innerWidth * 0.55;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    function applyVars(x, y) {
      el.style.setProperty('--cx', `${x.toFixed(1)}px`);
      el.style.setProperty('--cy', `${y.toFixed(1)}px`);
      // Subtle magnification parallax offset centered on cursor
      const ox = (x - window.innerWidth / 2) * -0.06;
      const oy = (y - window.innerHeight / 2) * -0.06;
      el.style.setProperty('--zoom-ox', `${ox.toFixed(1)}px`);
      el.style.setProperty('--zoom-oy', `${oy.toFixed(1)}px`);
    }

    applyVars(currentX, currentY);

    if (prefersReduced) return;

    function tick() {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      applyVars(currentX, currentY);

      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function handleMove(e) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* Smooth cursor-following lime radial illumination */}
      <div className="absolute inset-0 landing-cursor-glow" />

      {/* Zoomed lime-lit grid revealed inside the cursor spotlight */}
      <div className="absolute inset-0 landing-grid-zoom" />
    </div>
  );
}
