import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function AdminRoute() {
  const { isAuthenticated, isAdmin, loading } = useStudent();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080d12] text-[#F2F0EF]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#3892ad]"></div>
          <span className="text-xs text-[#869ab8] font-medium">Verifying admin access...</span>
        </div>
      </div>
    );
  }

  // Not authenticated at all -> redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated but NOT admin -> access denied
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#080d12] text-[#F2F0EF]">
        <div className="max-w-md w-full text-center space-y-5 p-8 bg-[#0e1921] rounded-3xl shadow-2xl border border-[#1d3a47]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#F2F0EF]">Access Restricted</h2>
            <p className="text-xs text-[#BBBDBC] leading-relaxed">
              This administrative area requires elevated administrator privileges. Your student account does not have access to these controls.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#F2F0EF] bg-[#245F73] hover:bg-[#2c748c] border border-[#3892ad]/40 rounded-xl transition-all shadow-lg shadow-[#245F73]/25"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Student Dashboard</span>
            </a>
            <a
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#142936] hover:bg-[#1a3547] border border-[#1d3a47] rounded-xl transition-all"
            >
              <span>Login as Admin</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
