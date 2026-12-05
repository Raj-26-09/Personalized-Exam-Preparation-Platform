import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useStudent } from '../../context/StudentContext';
import { 
  Menu, 
  ShieldCheck, 
  Bell, 
  Settings, 
  LogOut, 
  ChevronDown, 
  Users,
  Activity,
  CheckCircle2
} from 'lucide-react';

const adminTitleMap = {
  '/admin': 'Admin Overview',
  '/admin/dashboard': 'Admin Command Center',
  '/admin/students': 'Student Management',
  '/admin/analytics': 'Platform Analytics & Insights',
  '/admin/content': 'Curriculum & Content Management',
  '/admin/resources': 'Learning Resources Directory',
  '/admin/activity': 'Platform Activity & Audit Logs',
  '/admin/settings': 'System Settings & Telemetry'
};

export default function AdminHeader({ onOpenMobileNav }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { student, logoutUser } = useStudent();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Determine current page title
  let currentTitle = 'Admin Dashboard';
  for (const [path, title] of Object.entries(adminTitleMap)) {
    if (location.pathname === path || (path !== '/admin' && location.pathname.startsWith(path))) {
      currentTitle = title;
      break;
    }
  }

  const adminName = student?.full_name || "Administrator";
  const adminEmail = student?.email || "admin@example.com";

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <header 
      data-lenis-prevent
      className="h-16 bg-[#080d12]/98 border-b border-[#1d3a47]/80 px-4 md:px-8 flex items-center justify-between shrink-0 z-20 transition-colors text-[#F2F0EF]"
    >
      {/* Left: Mobile Menu Toggle & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileNav}
          className="md:hidden text-[#BBBDBC] hover:text-[#F2F0EF] p-2 rounded-xl hover:bg-[#0e1921] border border-transparent hover:border-[#1d3a47] cursor-pointer"
          aria-label="Open Mobile Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-[#F2F0EF] tracking-tight">{currentTitle}</h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live System
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#869ab8]">
            <span>GATE CSE Exam Platform</span>
            <span>•</span>
            <span className="text-[#64c4e3] font-medium capitalize">
              {location.pathname.replace('/admin/', '').replace('/admin', 'Dashboard') || 'Overview'}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Quick Students link */}
        <Link
          to="/admin/students"
          className="hidden md:flex items-center gap-1.5 text-xs text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#0e1921] hover:bg-[#142936] px-3 py-1.5 rounded-xl border border-[#1d3a47] transition-all"
        >
          <Users className="w-3.5 h-3.5 text-[#64c4e3]" />
          <span>Students</span>
        </Link>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-xl text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921] border border-transparent hover:border-[#1d3a47] transition-colors relative cursor-pointer"
            title="System alerts"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#3892ad] ring-2 ring-[#080d12]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-[#0e1921] rounded-2xl border border-[#1d3a47] shadow-2xl shadow-black/80 z-50 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1d3a47] mb-3">
                <h4 className="font-bold text-sm text-[#F2F0EF] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#64c4e3]" /> Admin Alerts
                </h4>
                <span className="text-[10px] text-[#64c4e3] bg-[#245F73]/25 border border-[#3892ad]/35 px-2 py-0.5 rounded-full font-bold">
                  All Systems Normal
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#080d12]/70 border border-[#1d3a47] text-[#BBBDBC]">
                  <div className="flex items-center justify-between font-semibold text-[#F2F0EF] mb-0.5">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> PostgreSQL Connected
                    </span>
                    <span className="text-[10px] text-[#869ab8]">Now</span>
                  </div>
                  <p className="text-[11px] text-[#869ab8]">Database connectivity and connection pool healthy.</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#080d12]/70 border border-[#1d3a47] text-[#BBBDBC]">
                  <div className="flex items-center justify-between font-semibold text-[#F2F0EF] mb-0.5">
                    <span>Curriculum Sync Complete</span>
                    <span className="text-[10px] text-[#869ab8]">Active</span>
                  </div>
                  <p className="text-[11px] text-[#869ab8]">All 78 topics and 558 resources are indexed.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#0e1921] border border-transparent hover:border-[#1d3a47] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-bold flex items-center justify-center text-xs border border-[#3892ad]/50 shadow-md">
              {adminName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:inline-block text-xs font-semibold text-[#F2F0EF] max-w-[120px] truncate">
              {adminName.split(' ')[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#BBBDBC]" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-[#0e1921] rounded-2xl border border-[#1d3a47] shadow-2xl shadow-black/80 z-50 p-2">
              <div className="p-3 border-b border-[#1d3a47] mb-1">
                <p className="text-xs font-bold text-[#F2F0EF]">{adminName}</p>
                <p className="text-[11px] text-[#869ab8] truncate mt-0.5">{adminEmail}</p>
                <span className="inline-block mt-1 text-[9px] bg-rose-500/20 text-rose-300 font-extrabold px-1.5 py-0.5 rounded border border-rose-500/30 uppercase">
                  Administrator
                </span>
              </div>

              <Link
                to="/admin/settings"
                onClick={() => setShowProfileMenu(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#14232e] rounded-xl transition-colors"
              >
                <Settings className="w-4 h-4 text-[#64c4e3]" />
                <span>System Settings</span>
              </Link>
              <Link
                to="/admin/activity"
                onClick={() => setShowProfileMenu(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#14232e] rounded-xl transition-colors"
              >
                <Activity className="w-4 h-4 text-[#869ab8]" />
                <span>Audit Logs</span>
              </Link>

              <div className="my-1 border-t border-[#1d3a47]" />

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
