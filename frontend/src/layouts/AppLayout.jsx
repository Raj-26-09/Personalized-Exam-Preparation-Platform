import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import AppSidebar from '../components/AppSidebar';
import Footer from '../components/Footer';

/** Layout for authenticated/post-onboarding pages. Sidebar only here. */
export default function AppLayout() {
  const token = localStorage.getItem('examprep-token') || sessionStorage.getItem('examprep-token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="layout-root">
      <div className="app-layout__body">
        <AppSidebar />
        <div className="app-layout__content">
          <main className="layout-main">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
