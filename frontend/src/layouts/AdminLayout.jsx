import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import { ToastContainer } from '../components/ui/Toast';
import ScrollToTop from '../components/common/ScrollToTop';

export default function AdminLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Pause global Lenis wheel listeners inside AdminLayout to guarantee native 60fps/120fps scroll performance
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

  return (
    <div 
      data-lenis-prevent
      className="h-screen w-full flex overflow-hidden bg-[#080d12] text-[#F2F0EF] antialiased"
    >
      <ScrollToTop />

      {/* 1. Left Fixed Sidebar */}
      <div className="hidden md:block h-full shrink-0">
        <AdminSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-[280px] max-w-full h-full bg-[#080d12] z-50">
            <AdminSidebar onCloseMobile={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* 2. Main Scrollable Content Area */}
      <div 
        data-lenis-prevent
        className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#080d12]"
      >
        <AdminHeader onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main
          id="admin-main-content"
          data-lenis-prevent
          tabIndex={0}
          className="flex-1 overflow-y-auto w-full min-w-0 focus:outline-none overscroll-contain"
        >
          <div className="max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 pb-16">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
}
