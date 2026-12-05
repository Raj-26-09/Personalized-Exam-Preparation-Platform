import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStudent } from '../../context/StudentContext';
import { 
  Search, 
  Bell, 
  User, 
  Settings, 
  LogOut, 
  ChevronDown, 
  Menu, 
  ExternalLink,
  Sparkles
} from 'lucide-react';

const titleMap = {
  '/dashboard': 'Preparation Dashboard',
  '/roadmap': 'Personalized Learning Roadmap',
  '/practice': 'Practice & Question Solver',
  '/planner': 'Study Schedule & Calendar',
  '/progress': 'Progress Tracking',
  '/analytics': 'Performance Analytics',
  '/resources': 'Resource Library',
  '/profile': 'Student Profile',
  '/settings': 'Account Settings'
};

export default function AppHeader({ onOpenMobileNav }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { student, logoutUser } = useStudent();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const pageTitle = titleMap[location.pathname] || 'PrepAI - Exam Prep Platform';

  // Dynamic notifications based on real student data
  const realNotifications = [];
  if (student?.streak_days && student.streak_days > 0) {
    realNotifications.push({
      id: 'streak',
      title: `${student.streak_days}-Day Streak Active! 🔥`,
      msg: `You've logged study activity for ${student.streak_days} consecutive days. Keep it up!`,
      time: 'Live',
      unread: true,
      path: '/progress'
    });
  }
  if (student?.target_score) {
    realNotifications.push({
      id: 'target',
      title: 'Target Score Set',
      msg: `Your target score for ${student?.selected_exam || 'GATE'} is ${student.target_score} marks.`,
      time: 'Profile',
      unread: false,
      path: '/profile'
    });
  }

  const handleNotificationClick = (path) => {
    if (path) {
      navigate(path);
      setShowNotifications(false);
    }
  };

  const studentName = student?.full_name || student?.fullName || "Student";
  const studentEmail = student?.email || "";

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
    <header className="h-16 bg-[#080d12]/98 border-b border-[#1d3a47]/80 px-4 md:px-8 flex items-center justify-between shrink-0 z-20 transition-colors text-[#F2F0EF] transform-gpu">
      {/* Left: Mobile Menu Button & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileNav}
          className="md:hidden text-[#BBBDBC] hover:text-[#F2F0EF] p-2 rounded-xl hover:bg-[#0e1921] border border-transparent hover:border-[#1d3a47] cursor-pointer"
          aria-label="Open Mobile Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-[#F2F0EF] tracking-tight">{pageTitle}</h1>
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#BBBDBC]">
            <span>{student?.selected_exam || "GATE CSE 2026"}</span>
            <span>•</span>
            <span className="capitalize">{location.pathname.replace('/', '') || 'Dashboard'}</span>
          </div>
        </div>
      </div>

      {/* Right: Actions (Notifications, Profile Menu) */}
      <div className="flex items-center gap-3">

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-xl text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#0e1921] border border-transparent hover:border-[#1d3a47] transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#3892ad] ring-2 ring-[#080d12] animate-pulse" />
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#0e1921] rounded-2xl border border-[#1d3a47] shadow-2xl shadow-black/80 z-50 p-4 animate-slide-up">
              <div className="flex items-center justify-between pb-3 border-b border-[#1d3a47] mb-3">
                <h4 className="font-bold text-sm text-[#F2F0EF] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#64c4e3]" /> Notifications
                </h4>
                {realNotifications.length > 0 && (
                  <span className="text-[10px] font-semibold text-[#64c4e3] bg-[#245F73]/25 border border-[#3892ad]/35 px-2 py-0.5 rounded-full">
                    {realNotifications.length} New
                  </span>
                )}
              </div>
              <div className="space-y-2.5">
                {realNotifications.length > 0 ? (
                  realNotifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n.path)}
                      className={`p-3 rounded-xl border text-xs cursor-pointer hover:border-[#3892ad] transition-all ${
                        n.unread 
                          ? 'bg-[#245F73]/15 border-[#3892ad]/35 text-[#F2F0EF]' 
                          : 'bg-[#080d12]/70 border-[#1d3a47] text-[#BBBDBC]'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-[#F2F0EF] flex items-center gap-1">
                          {n.title}
                          <ExternalLink className="w-3 h-3 text-[#64c4e3] opacity-75" />
                        </span>
                        <span className="text-[10px] text-[#869ab8]">{n.time}</span>
                      </div>
                      <p className="text-[#BBBDBC] leading-relaxed">{n.msg}</p>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-xs text-[#869ab8]">
                    <Bell className="w-6 h-6 mx-auto mb-2 opacity-40 text-[#64c4e3]" />
                    <p className="font-medium text-[#BBBDBC]">No new notifications</p>
                    <p className="text-[11px] mt-0.5 text-[#6c8299]">You're all caught up with your study plan.</p>
                  </div>
                )}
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
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#0e1921] border border-transparent hover:border-[#1d3a47] transition-colors cursor-pointer"
          >
            <div className="relative">
              {profilePicture && !imgError ? (
                <img
                  src={profilePicture}
                  alt={studentName}
                  onError={() => setImgError(true)}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-[#3892ad]/50"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-bold flex items-center justify-center text-xs border border-[#3892ad]/50 shadow-md">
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
            <span className="hidden sm:inline-block text-xs font-semibold text-[#F2F0EF] max-w-[110px] truncate">
              {studentName.split(' ')[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#BBBDBC]" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-[#0e1921] rounded-2xl border border-[#1d3a47] shadow-2xl shadow-black/80 z-50 p-2 animate-slide-up">
              <div className="p-3 border-b border-[#1d3a47] mb-1">
                <p className="text-xs font-bold text-[#F2F0EF]">{studentName}</p>
                <p className="text-[11px] text-[#BBBDBC] truncate mt-0.5">{studentEmail}</p>
              </div>
              <button
                onClick={() => { navigate('/profile'); setShowProfileMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#14232e] rounded-xl transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-[#64c4e3]" />
                <span>My Profile</span>
              </button>
              <button
                onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-[#F2F0EF] hover:bg-[#14232e] rounded-xl transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#BBBDBC]" />
                <span>Settings</span>
              </button>
              <div className="my-1 border-t border-[#1d3a47]" />
              <button
                onClick={async () => { await logoutUser(); navigate('/login'); setShowProfileMenu(false); }}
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
