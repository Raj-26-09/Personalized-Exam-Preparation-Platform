import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AppSidebar from '../components/AppSidebar';
import AppHeader from '../components/layout/AppHeader';
import { MobileBottomBar, MobileDrawer } from '../components/layout/MobileNav';
import { ToastContainer } from '../components/ui/Toast';
import ScrollToTop from '../components/common/ScrollToTop';

export default function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <ScrollToTop />
      {/* Desktop Sidebar */}
      <AppSidebar />

      {/* Mobile Drawer */}
      <MobileDrawer isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <AppHeader onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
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
