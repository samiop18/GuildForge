import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ReactLenis, useLenis } from 'lenis/react';

function RouteScrollSync() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        lenis.scrollTo(target, { offset: -64 });
        return;
      }
    }

    lenis.scrollTo(0, { immediate: true });
  }, [pathname, hash, lenis]);

  return null;
}

export function SmoothScroll({ children }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        duration: 1.15,
        smoothWheel: true,
        anchors: { offset: -64 },
        allowNestedScroll: true,
      }}
    >
      <RouteScrollSync />
      {children}
    </ReactLenis>
  );
}
