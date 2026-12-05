import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useStudent } from '../../context/StudentContext';
import { 
  LayoutDashboard, 
  Users, 
  ChartNoAxesCombined, 
  BookOpen, 
  Library, 
  Activity, 
  Settings, 
  LogOut, 
  ShieldCheck,
  ExternalLink,
  GraduationCap
} from 'lucide-react';

const adminNavItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/admin/content', label: 'Content', icon: BookOpen },
  { to: '/admin/resources', label: 'Resources', icon: Library },
  { to: '/admin/activity', label: 'Activity Logs', icon: Activity },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar({ onCloseMobile }) {
  const { student, logoutUser } = useStudent();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const adminName = student?.full_name || "Administrator";
  const adminEmail = student?.email || "admin@example.com";

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <aside 
      data-lenis-prevent
      className={`h-full bg-[#080d12] text-[#BBBDBC] flex flex-col transition-all duration-300 z-30 border-r border-[#1d3a47]/80 shrink-0 ${
      collapsed ? 'w-20' : 'w-[280px]'
    }`}>
      {/* 1. Brand Header (Click logo to Hide/Show Sidebar) */}
      <div className={`h-16 px-5 flex items-center border-b border-[#1d3a47]/80 shrink-0 ${
        collapsed ? 'justify-center' : 'justify-start'
      }`}>
        {!collapsed ? (
          <div 
            onClick={() => setCollapsed(true)} 
            className="flex items-center gap-3 cursor-pointer group select-none transition-all w-full"
            title="Click logo to collapse sidebar"
          >
            <div className="p-2 bg-[#245F73] text-[#F2F0EF] rounded-xl shadow-md shadow-[#245F73]/25 border border-[#3892ad]/50 group-hover:brightness-110 group-hover:border-[#64c4e3] transition-all transform-gpu group-active:scale-95 shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#64c4e3]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-base text-[#F2F0EF] tracking-tight block group-hover:text-[#64c4e3] transition-colors truncate">PrepAI</span>
                <span className="text-[9px] bg-rose-500/20 text-rose-300 font-extrabold px-1.5 py-0.5 rounded border border-rose-500/40 uppercase tracking-wider shrink-0">
                  ADMIN
                </span>
              </div>
              <span className="text-[10px] text-[#869ab8] font-medium block truncate">Platform Management</span>
            </div>
          </div>
        ) : (
          <div 
            onClick={() => setCollapsed(false)}
            className="p-2 bg-[#245F73] text-[#F2F0EF] rounded-xl shadow-md border border-[#3892ad]/40 cursor-pointer hover:brightness-110 hover:border-[#64c4e3] transition-all transform-gpu active:scale-95"
            title="Click logo to expand sidebar"
          >
            <ShieldCheck className="w-5 h-5 text-[#64c4e3]" />
          </div>
        )}
      </div>

      {/* 2. Middle Navigation Section */}
      <div className="flex-1 overflow-y-auto space-y-2 py-4 select-none px-3">
        {/* Admin Badge Pill */}
        {!collapsed && (
          <div className="mx-1 mb-3 p-3 rounded-2xl bg-[#0e1921]/90 border border-[#1d3a47] flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <span className="text-[9px] text-[#869ab8] font-bold uppercase tracking-wider block">ROLE STATUS</span>
                <span className="text-xs font-black text-[#F2F0EF] tracking-wide">Administrator</span>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/30">
              Active
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-1">
          <span className={`text-[10px] uppercase font-bold text-[#869ab8] px-3 tracking-wider ${collapsed ? 'hidden' : 'block mb-2'}`}>
            Admin Controls
          </span>

          {adminNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-200 transform-gpu ${
                    isActive
                      ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_12px_rgba(56,146,173,0.18)]'
                      : 'text-[#BBBDBC] font-medium hover:text-[#F2F0EF] hover:bg-[#0e1921] border border-transparent'
                  }`
                }
                title={collapsed ? item.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-[#64c4e3]' : 'text-[#869ab8] group-hover:text-[#64c4e3]'
                    }`} />
                    {!collapsed && <span>{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="my-3 border-t border-[#1d3a47]/70" />

          {/* Student View Shortcut */}
          <span className={`text-[10px] uppercase font-bold text-[#869ab8] px-3 tracking-wider ${collapsed ? 'hidden' : 'block mb-2'}`}>
            Portal Preview
          </span>
          <a
            href="/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921] border border-transparent transition-all"
            title="View student dashboard in a new tab"
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-4 h-4 text-[#869ab8] group-hover:text-[#64c4e3]" />
              {!collapsed && <span>Student Portal</span>}
            </div>
            {!collapsed && <ExternalLink className="w-3.5 h-3.5 text-[#869ab8] opacity-70" />}
          </a>
        </nav>
      </div>

      {/* 3. Footer: Admin Profile & Logout */}
      <div className="p-3 border-t border-[#1d3a47]/80 bg-[#080d12] shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#0e1921] border border-[#1d3a47]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-bold flex items-center justify-center text-xs border border-[#3892ad]/50 shrink-0">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#F2F0EF] truncate">{adminName}</p>
                <p className="text-[10px] text-[#869ab8] truncate">{adminEmail}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="text-[#BBBDBC] hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex justify-center text-[#BBBDBC] hover:text-rose-400 p-2 rounded-xl hover:bg-rose-500/10 transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
}
