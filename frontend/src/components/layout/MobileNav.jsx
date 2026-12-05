import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Route, 
  Pencil, 
  CalendarDays, 
  User, 
  X, 
  TrendingUp, 
  ChartNoAxesCombined, 
  Library, 
  Settings, 
  GraduationCap 
} from 'lucide-react';

export function MobileBottomBar() {
  const bottomItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/roadmap', label: 'Roadmap', icon: Route },
    { to: '/practice', label: 'Practice', icon: Pencil },
    { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#080d12]/95 backdrop-blur-md border-t border-[#1d3a47]/80 flex items-center justify-around z-40 px-2 shadow-2xl">
      {bottomItems.map(item => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-colors ${
                isActive
                  ? 'text-[#64c4e3] font-bold'
                  : 'text-[#BBBDBC] hover:text-[#F2F0EF]'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px]">{item.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
}

export function MobileDrawer({ isOpen, onClose }) {
  if (!isOpen) return null;

  const allItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/roadmap', label: 'My Roadmap', icon: Route },
    { to: '/practice', label: 'Practice', icon: Pencil },
    { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    { to: '/resources', label: 'Resources', icon: Library },
    { to: '/profile', label: 'Profile & Settings', icon: User },
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden bg-black/80 backdrop-blur-xs flex">
      <div className="w-4/5 max-w-xs bg-[#080d12] text-[#BBBDBC] h-full p-5 flex flex-col justify-between shadow-2xl border-r border-[#1d3a47]">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#1d3a47] mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#245F73] text-[#F2F0EF] rounded-lg border border-[#3892ad]/40">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-[#F2F0EF] text-base">PrepAI</span>
            </div>
            <button onClick={onClose} className="p-1 text-[#BBBDBC] hover:text-[#F2F0EF] cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#869ab8] px-3 tracking-wider block mb-1">
              Main Menu
            </span>
            <NavLink
              to="/dashboard"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4 text-[#64c4e3]" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/roadmap"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <Route className="w-4 h-4 text-[#64c4e3]" />
              <span>My Roadmap</span>
            </NavLink>
            <NavLink
              to="/practice"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <Pencil className="w-4 h-4 text-[#64c4e3]" />
              <span>Practice Questions</span>
            </NavLink>
            <NavLink
              to="/planner"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <CalendarDays className="w-4 h-4 text-[#64c4e3]" />
              <span>Study Plan</span>
            </NavLink>
            <NavLink
              to="/analytics"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <ChartNoAxesCombined className="w-4 h-4 text-[#64c4e3]" />
              <span>Analytics</span>
            </NavLink>
            <NavLink
              to="/resources"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <Library className="w-4 h-4 text-[#64c4e3]" />
              <span>Resources</span>
            </NavLink>

            <div className="my-3 border-t border-[#1d3a47]" />

            <span className="text-[10px] uppercase font-bold text-[#869ab8] px-3 tracking-wider block mb-1">
              Account
            </span>
            <NavLink
              to="/profile"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#245F73]/25 text-[#F2F0EF] font-bold border border-[#3892ad]/50 shadow-[0_0_10px_rgba(56,146,173,0.18)]'
                    : 'text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921]'
                }`
              }
            >
              <User className="w-4 h-4 text-[#64c4e3]" />
              <span>Profile & Settings</span>
            </NavLink>
          </nav>
        </div>
      </div>
      <div className="flex-1" onClick={onClose} />
    </div>
  );
}
