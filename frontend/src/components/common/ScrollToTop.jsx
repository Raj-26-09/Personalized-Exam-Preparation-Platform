import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop Component — Ensures the browser window and document
 * start at the top (0, 0) on every route/page navigation across the application.
 */
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    // If navigating to a hash anchor (e.g. /#features or /#about), scroll smoothly to that target
    if (hash) {
      const targetId = hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        if (window.lenis) {
          window.lenis.scrollTo(element, { offset: -64 });
        } else {
          element.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
    }

    // Reset window and document scroll position on route/search change
    const mainContainer = document.getElementById('app-main-content');
    if (mainContainer) {
      mainContainer.scrollTop = 0;
    }
    const adminContainer = document.getElementById('admin-main-content');
    if (adminContainer) {
      adminContainer.scrollTop = 0;
    }

    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname, search, hash]);

  return null;
}


