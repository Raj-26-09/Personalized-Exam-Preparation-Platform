import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, 
  Route, 
  Pencil, 
  CalendarDays, 
  TrendingUp, 
  ChartNoAxesCombined, 
  Library, 
  User, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Sparkles
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/roadmap', label: 'My Roadmap', icon: Route },
  { to: '/practice', label: 'Practice', icon: Pencil },
  { to: '/planner', label: 'Study Planner', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/resources', label: 'Resources', icon: Library },
];

const secondaryNavItems = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppSidebar() {
  const { student, prepCategory } = useStudent();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`bg-slate-900 text-slate-300 flex flex-col justify-between transition-all duration-300 z-30 border-r border-slate-800 hidden md:flex ${
      collapsed ? 'w-20' : 'w-64'
    }`}>
      <div>
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          {!collapsed ? (
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-500/20">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-base text-white tracking-tight block">Exam Preparation Platform</span>
                <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">GATE CSE 2026</span>
              </div>
            </div>
          ) : (
            <div className="mx-auto p-2 bg-blue-600 rounded-xl text-white shadow-md">
              <GraduationCap className="w-5 h-5" />
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Category Pill */}
        {!collapsed && (
          <div className="mx-4 my-4 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <div>
                <span className="text-[10px] text-slate-400 font-medium block">PREP LEVEL</span>
                <span className="text-xs font-bold text-white">{prepCategory}</span>
              </div>
            </div>
            <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-semibold border border-blue-500/30">
              Active
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          <span className={`text-[10px] uppercase font-bold text-slate-500 px-3 tracking-wider ${collapsed ? 'hidden' : 'block mb-2'}`}>
            Main Menu
          </span>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                  }`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 flex-shrink-0`} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}

          <div className="my-4 border-t border-slate-800/80" />

          <span className={`text-[10px] uppercase font-bold text-slate-500 px-3 tracking-wider ${collapsed ? 'hidden' : 'block mb-2'}`}>
            Account
          </span>
          {secondaryNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                  }`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        {!collapsed ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="flex items-center gap-3">
              <img
                src={student?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"}
                alt={student?.fullName}
                className="w-9 h-9 rounded-full object-cover border border-blue-500/50"
              />
              <div className="overflow-hidden">
                <span className="text-sm font-semibold text-white truncate block">{student?.fullName || "Alex Sharma"}</span>
                <span className="text-[11px] text-slate-400 truncate block">{student?.targetExam || "GATE CSE 2026"}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="w-full flex justify-center p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
}
