import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { 
  LayoutDashboard, 
  Route, 
  TrendingUp, 
  ChartNoAxesCombined, 
  Library, 
  User, 
  Settings, 
  LogOut, 
  GraduationCap, 
  Sparkles,
  Pencil
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/roadmap', label: 'My Roadmap', icon: Route },
  { to: '/practice', label: 'Practice Questions', icon: Pencil },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/resources', label: 'Resources', icon: Library },
];

const secondaryNavItems = [
  { to: '/profile', label: 'Profile & Settings', icon: User },
];

export default function AppSidebar() {
  const { student, prepCategory, logoutUser } = useStudent();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const studentName = student?.full_name || student?.fullName || "Student";
  const targetExam = student?.selected_exam || "GATE CSE 2026";

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  const [imgError, setImgError] = useState(false);
  const profilePicture = student?.profile_picture || student?.avatarUrl;

  React.useEffect(() => {
    setImgError(false);
  }, [profilePicture]);

  const isGoogleUser = Boolean(
    student?.google_id || 
    (profilePicture && profilePicture.includes('googleusercontent')) ||
    student?.auth_provider === 'google'
  );

  return (
    <aside className={`h-full bg-[#080d12] text-[#BBBDBC] flex flex-col transition-all duration-300 z-30 border-r border-[#1d3a47]/80 hidden md:flex shrink-0 ${
      collapsed ? 'w-20' : 'w-[280px]'
    }`}>
      {/* 1. Fixed Brand Header (Click logo to Hide/Show Sidebar) */}
      <div className={`h-16 px-5 flex items-center border-b border-[#1d3a47]/80 shrink-0 ${
        collapsed ? 'justify-center' : 'justify-start'
      }`}>
        {!collapsed ? (
          <div 
            onClick={() => setCollapsed(true)} 
            className="flex items-center gap-3 cursor-pointer group select-none transition-all w-full"
            title="Click to collapse sidebar"
          >
            <div className="p-2 bg-[#245F73] text-[#F2F0EF] rounded-xl shadow-md shadow-[#245F73]/25 border border-[#3892ad]/50 group-hover:brightness-110 group-hover:border-[#64c4e3] transition-all transform-gpu group-active:scale-95 shrink-0">
              <GraduationCap className="w-5 h-5 text-[#F2F0EF]" />
            </div>
            <div className="min-w-0">
              <span className="font-black text-base text-[#F2F0EF] tracking-tight block group-hover:text-[#64c4e3] transition-colors truncate">PrepAI</span>
              <span className="text-[10px] text-[#64c4e3] font-bold uppercase tracking-wider block truncate">{targetExam}</span>
            </div>
          </div>
        ) : (
          <div 
            onClick={() => setCollapsed(false)}
            className="p-2 bg-[#245F73] text-[#F2F0EF] rounded-xl shadow-md border border-[#3892ad]/40 cursor-pointer hover:brightness-110 hover:border-[#64c4e3] transition-all transform-gpu active:scale-95"
            title="Click to expand sidebar"
          >
            <GraduationCap className="w-5 h-5 text-[#F2F0EF]" />
          </div>
        )}
      </div>

      {/* 2. Unscrollable Middle Navigation Section */}
      <div className="flex-1 overflow-hidden space-y-2 py-3 select-none">
        {/* Prep Level Section (Clickable) */}
        {!collapsed && (
          <div 
            onClick={() => navigate('/profile')}
            className="mx-4 mb-2 p-3 rounded-2xl bg-[#0e1921]/90 border border-[#1d3a47] hover:border-[#3892ad]/50 flex items-center justify-between shadow-sm cursor-pointer transition-all hover:bg-[#112330] group"
            title="View Profile & Preparation Level"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse shrink-0 group-hover:scale-110 transition-transform" />
              <div>
                <span className="text-[9px] text-[#869ab8] font-bold uppercase tracking-wider block">PREP LEVEL</span>
                <span className="text-xs font-black text-[#F2F0EF] tracking-wide">{prepCategory || 'INTERMEDIATE'}</span>
              </div>
            </div>
            <span className="text-[10px] bg-[#733E24]/30 text-amber-300 px-2.5 py-0.5 rounded-full font-bold border border-[#733E24]/70">
              Active
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="px-3 space-y-1">
          <span className={`text-[10px] uppercase font-bold text-[#869ab8] px-3 tracking-wider ${collapsed ? 'hidden' : 'block mb-1.5'}`}>
            Main Menu
          </span>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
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

          <span className={`text-[10px] uppercase font-bold text-[#869ab8] px-3 tracking-wider ${collapsed ? 'hidden' : 'block mb-1.5'}`}>
            Account
          </span>
          {secondaryNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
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
        </nav>
      </div>

      {/* 3. Fixed User Footer Profile */}
      <div className="p-3 border-t border-[#1d3a47]/80 bg-[#080d12] shrink-0">
        {!collapsed ? (
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#0e1921] border border-[#1d3a47]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                {profilePicture && !imgError ? (
                  <img
                    src={profilePicture}
                    alt={studentName}
                    onError={() => setImgError(true)}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-[#3892ad]/50"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-bold flex items-center justify-center text-xs border border-[#3892ad]/50">
                    {studentName.charAt(0).toUpperCase()}
                  </div>
                )}
                {isGoogleUser && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-white rounded-full p-0.5 flex items-center justify-center shadow">
                    <svg className="w-2 h-2" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                      <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.02 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#F2F0EF] truncate">{studentName}</p>
                <p className="text-[10px] text-[#BBBDBC] truncate">{student?.email || 'Student'}</p>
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
