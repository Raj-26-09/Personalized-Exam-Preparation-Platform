import React from 'react';
import { Outlet } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import Footer from '../components/Footer';

/** Layout for public pages: Landing, Register, About, etc. No sidebar. */
export default function PublicLayout() {
  return (
    <div className="layout-root">
      <PublicNavbar />
      <main className="pub-layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
