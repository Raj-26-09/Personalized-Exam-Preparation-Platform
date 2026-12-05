import React, { useEffect } from 'react';
import Lenis from 'lenis';

export default function SmoothScrollProvider({ children }) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initialize silky-smooth momentum scrolling with smart prevent filter for nested dashboard panes
    const lenis = new Lenis({
      duration: 0.75,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      infinite: false,
      prevent: (node) => {
        if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
          return true;
        }
        return (
          node?.id === 'app-main-content' ||
          node?.id === 'admin-main-content' ||
          Boolean(node?.closest?.('[data-lenis-prevent]')) ||
          Boolean(node?.closest?.('#app-main-content')) ||
          Boolean(node?.closest?.('#admin-main-content'))
        );
      }
    });

    window.lenis = lenis;

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
      delete window.lenis;
    };
  }, []);

  return <>{children}</>;
}
