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
    { to: '/planner', label: 'Planner', icon: CalendarDays },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-around z-40 px-2 shadow-lg">
      {bottomItems.map(item => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
    { to: '/planner', label: 'Study Planner', icon: CalendarDays },
    { to: '/progress', label: 'Progress', icon: TrendingUp },
    { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    { to: '/resources', label: 'Resources', icon: Library },
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden bg-slate-900/60 backdrop-blur-xs flex">
      <div className="w-4/5 max-w-xs bg-slate-900 text-slate-300 h-full p-5 flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-600 rounded-lg text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-white text-base">Exam Preparation Platform</span>
            </div>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {allItems.map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
      <div className="flex-1" onClick={onClose} />
    </div>
  );
}
