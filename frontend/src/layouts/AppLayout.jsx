import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import AppSidebar from '../components/AppSidebar';
import AppHeader from '../components/layout/AppHeader';
import { MobileBottomBar, MobileDrawer } from '../components/layout/MobileNav';
import { ToastContainer } from '../components/ui/Toast';
import ScrollToTop from '../components/common/ScrollToTop';
import { useStudent } from '../context/StudentContext';

export default function AppLayout() {
  const { isAuthenticated, loading } = useStudent();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Pause global Lenis wheel listeners inside AppLayout to guarantee native 60fps/120fps scroll performance
  useEffect(() => {
    if (window.lenis) {
      window.lenis.stop();
    }
    return () => {
      if (window.lenis) {
        window.lenis.start();
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#080d12] text-[#F2F0EF]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#3892ad]"></div>
          <span className="text-xs text-[#869ab8] font-medium">Verifying session...</span>
        </div>
      </div>
    );
  }

  // Once project/browser is closed and reopened, session expires -> new user must sign in
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div 
      data-lenis-prevent
      className="h-screen w-full flex overflow-hidden bg-[#080d12] text-[#F2F0EF] antialiased transition-colors selection:bg-[#245F73]/40 selection:text-[#F2F0EF]"
    >
      <ScrollToTop />
      
      {/* 1. Left Sidebar (Fixed & Unscrollable) */}
      <AppSidebar />

      {/* Mobile Drawer */}
      <MobileDrawer isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* 2. Right Part Content Area (Independently Scrollable) */}
      <div 
        data-lenis-prevent
        className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#080d12]"
      >
        <AppHeader onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main 
          id="app-main-content" 
          data-lenis-prevent
          tabIndex={0}
          className="flex-1 overflow-y-auto min-w-0 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto pb-20 md:pb-8 focus:outline-none overscroll-contain"
        >
          <Outlet />
        </main>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <MobileBottomBar />

      {/* Global Toast Notification Container */}
      <ToastContainer />
    </div>
  );
}
