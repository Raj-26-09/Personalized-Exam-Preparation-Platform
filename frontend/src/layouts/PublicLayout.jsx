import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import StickyRevealFooter from '../components/ui/StickyRevealFooter';
import { ToastContainer } from '../components/ui/Toast';
import ScrollToTop from '../components/common/ScrollToTop';

export default function PublicLayout() {
  const location = useLocation();
  const bgStyle = "radial-gradient(ellipse at 50% 0%, #0d2a33 0%, #080d12 60%, #1f100a 100%)";

  // Hide navbar on login / sign-in, register, and onboarding workflows
  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const isOnboarding = location.pathname.startsWith('/onboarding');
  const hideNavbar = isAuthPage || isOnboarding;

  // Footer is strictly intended for public showcase pages (Home, About)
  // It is explicitly omitted on onboarding, exam-selection, auth, and application workflows
  const showFooter = ['/', '/about'].includes(location.pathname);

  return (
    <div
      className={isAuthPage ? "h-screen w-full overflow-hidden flex flex-col items-center justify-center relative antialiased text-[#F2F0EF]" : "min-h-screen flex flex-col relative antialiased transition-colors duration-500 text-[#F2F0EF] selection:bg-[#245F73]/40 selection:text-[#F2F0EF]"}
      style={{ background: bgStyle }}
    >
      <ScrollToTop />
      {!hideNavbar && <PublicNavbar />}
      
      {/* Main Content Layer */}
      <div className={isAuthPage ? "w-full h-full flex items-center justify-center relative z-10" : `relative z-10 min-h-screen ${showFooter ? 'border-b border-zinc-800/80' : ''}`}>
        <main className={!hideNavbar ? "pt-20" : isAuthPage ? "w-full h-full flex items-center justify-center p-2 sm:p-4" : "w-full min-h-screen py-6 sm:py-10"}>
          <Outlet />
        </main>
      </div>

      {/* Footer Container - strictly for public marketing pages */}
      {showFooter && (
        <div className="relative w-full z-0">
          <StickyRevealFooter />
        </div>
      )}
      
      <ToastContainer />
    </div>
  );
}

