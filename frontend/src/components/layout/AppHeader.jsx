import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useStudent } from '../../context/StudentContext';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  User, 
  Settings, 
  LogOut, 
  CheckCircle2, 
  BookOpen,
  ChevronDown,
  Menu,
  ExternalLink
} from 'lucide-react';

const titleMap = {
  '/dashboard': 'Preparation Dashboard',
  '/roadmap': 'Personalized Learning Roadmap',
  '/practice': 'Practice & Question Solver',
  '/planner': 'Study Schedule & Calendar',
  '/progress': 'Progress Tracking',
  '/analytics': 'Performance Analytics',
  '/resources': 'GATE CSE Resource Library',
  '/profile': 'Student Profile',
  '/settings': 'Account Settings'
};

export default function AppHeader({ onOpenMobileNav }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { student, logoutUser } = useStudent();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const pageTitle = titleMap[location.pathname] || 'GATE CSE Prep Platform';

  const mockNotifications = [
    { id: 1, title: 'Recommended Topic Update', msg: 'Process Scheduling has been prioritized for your OS prep.', time: '10m ago', unread: true, path: '/recommendations' },
    { id: 2, title: '7-Day Streak Achieved! 🎉', msg: 'You have logged study hours every day for 7 consecutive days.', time: '1h ago', unread: true, path: '/progress' },
    { id: 3, title: 'New Resource Added', msg: 'DBMS Normalization Solved PYQs (2024) is now available.', time: '1d ago', unread: false, path: '/resources' }
  ];

  const handleNotificationClick = (path) => {
    if (path) {
      navigate(path);
      setShowNotifications(false);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate('/resources');
    }
  };

  const studentName = student?.full_name || student?.fullName || "Alex Sharma";
  const studentEmail = student?.email || "alex.sharma@example.com";

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20 transition-colors">
      {/* Left: Mobile Menu Button & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileNav}
          className="md:hidden text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open Mobile Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">{pageTitle}</h1>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{student?.selected_exam || "GATE CSE 2026"}</span>
            <span>•</span>
            <span className="capitalize">{location.pathname.replace('/', '') || 'Dashboard'}</span>
          </div>
        </div>
      </div>

      {/* Center: Global Search Input */}
      <div className="hidden lg:flex items-center max-w-md w-full mx-6 relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          placeholder="Search subjects, topics, PYQs, resources... (Press Enter)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleSearchSubmit}
          className="w-full pl-9 pr-4 py-1.5 text-sm rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Right: Actions (Notifications, Theme Toggle, Profile Menu) */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-4 animate-slide-up">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
                <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">Notifications</h4>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-full">
                  2 New
                </span>
              </div>
              <div className="space-y-2.5">
                {mockNotifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n.path)}
                    className={`p-3 rounded-xl border text-xs cursor-pointer hover:border-blue-400 transition-all ${
                      n.unread 
                        ? 'bg-blue-50/50 border-blue-100 dark:bg-blue-950/30 dark:border-blue-900/50' 
                        : 'bg-slate-50 border-slate-100 dark:bg-slate-800/40 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-slate-900 dark:text-slate-200 flex items-center gap-1">
                        {n.title}
                        <ExternalLink className="w-3 h-3 text-blue-500 opacity-60" />
                      </span>
                      <span className="text-[10px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">{n.msg}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs border border-blue-500/50">
              {studentName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:inline-block text-sm font-semibold text-slate-800 dark:text-slate-200">
              {studentName.split(' ')[0]}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-2 animate-slide-up">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 mb-1">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{studentName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{studentEmail}</p>
              </div>
              <button
                onClick={() => { navigate('/profile'); setShowProfileMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <User className="w-4 h-4 text-blue-500" />
                <span>My Profile</span>
              </button>
              <button
                onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span>Settings</span>
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                onClick={() => { logoutUser(); navigate('/login'); setShowProfileMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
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
