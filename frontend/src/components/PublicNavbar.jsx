import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  GraduationCap, 
  User, 
  LayoutDashboard, 
  Route, 
  Settings, 
  LogOut, 
  ChevronDown, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Button } from './ui/Button';
import PillNav from './react-bits/PillNav';
import { useStudent } from '../context/StudentContext';

const GoogleIcon = ({ className = "w-3 h-3" }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.02 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

export default function PublicNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { student, isAuthenticated, logoutUser } = useStudent();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef(null);

  const navItems = [
    { label: "Home", href: "#home", targetId: "home" },
    { label: "Features", href: "#features", targetId: "features" },
    { label: "How It Works", href: "#how-it-works", targetId: "how-it-works" },
    { label: "About", href: "#about", targetId: "about" }
  ];

  const [activeSection, setActiveSection] = useState('#home');

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // High-performance IntersectionObserver ScrollSpy (Zero scroll event listeners, zero DOM reflows)
  useEffect(() => {
    if (location.pathname !== '/') return;

    const sections = ['home', 'features', 'how-it-works', 'about'];
    const elements = sections.map((id) => document.getElementById(id)).filter(Boolean);

    if (elements.length === 0) return;

    const visibleRatios = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = 'home';
        let maxRatio = 0;

        for (const id of sections) {
          const ratio = visibleRatios.get(id) || 0;
          if (ratio > maxRatio) {
            maxRatio = ratio;
            bestId = id;
          }
        }

        if (maxRatio > 0) {
          const current = `#${bestId}`;
          setActiveSection((prev) => (prev !== current ? current : prev));
        } else if (window.scrollY < 200) {
          setActiveSection('#home');
        }
      },
      {
        rootMargin: '-80px 0px -40% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0]
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [location.pathname]);

  const handleNavClick = (e, item) => {
    const targetId = item?.targetId || 'home';
    if (location.pathname === '/') {
      e.preventDefault();
      setActiveSection(`#${targetId}`);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${targetId}`);
    }
  };

  const handleLogoClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      setActiveSection('#home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  const handleSignOut = async () => {
    setShowUserMenu(false);
    await logoutUser();
    navigate('/');
  };

  const isUserSignedIn = Boolean(isAuthenticated || student);
  const studentName = student?.full_name || student?.fullName || "Student";
  const studentEmail = student?.email || "";
  const profilePicture = student?.profile_picture || student?.avatarUrl;
  const isGoogleUser = Boolean(
    student?.google_id || 
    (profilePicture && profilePicture.includes('googleusercontent')) ||
    student?.auth_provider === 'google'
  );

  return (
    <header className="h-20 fixed top-0 left-0 right-0 z-[100] px-4 md:px-8 shadow-lg transition-colors duration-300 backdrop-blur-md border-b bg-[#080d12]/95 border-[#1d3a47]/80 text-[#F2F0EF]">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between relative">
        {/* Brand Logo */}
        <a 
          href="#home" 
          onClick={handleLogoClick}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="p-2.5 bg-gradient-to-br from-[#245F73] to-[#143947] rounded-xl text-[#F2F0EF] border border-[#3892ad]/40 shadow-lg shadow-[#245F73]/25">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight block text-[#F2F0EF]">
              PrepAI
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#BBBDBC]">
              Exam Preparation Platform
            </span>
          </div>
        </a>

        {/* Center Pill Navigation */}
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
          <PillNav
            logo={null}
            logoAlt="PrepAI Logo"
            items={navItems}
            activeHref={activeSection}
            ease="power2.easeOut"
            baseColor="#F2F0EF"
            pillColor="#245F73"
            hoveredPillTextColor="#F2F0EF"
            pillTextColor="#BBBDBC"
            onItemClick={handleNavClick}
            initialLoadAnimation
          />
        </div>

        {/* Right Actions: Profile Picture if Signed In, or Sign In Button */}
        <div className="flex items-center gap-2.5" ref={menuRef}>
          {isUserSignedIn ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-[#142d38]/80 hover:bg-[#1a3845] border border-[#2d586b]/70 hover:border-[#3892ad] transition-all cursor-pointer shadow-md focus:outline-none focus:ring-2 focus:ring-[#3892ad]/50"
                aria-label="User Account Menu"
              >
                {/* Profile Picture Avatar */}
                <div className="relative">
                  {profilePicture && !imgError ? (
                    <img
                      src={profilePicture}
                      alt={studentName}
                      onError={() => setImgError(true)}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-[#3892ad]/60 ring-2 ring-[#245F73]/40"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#245F73] to-[#3892ad] text-white font-bold flex items-center justify-center text-xs border border-[#3892ad]/60 ring-2 ring-[#245F73]/40">
                      {studentName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {/* Google Badge Overlay if signed in via Google */}
                  {isGoogleUser && (
                    <div 
                      className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full shadow border border-slate-200 flex items-center justify-center"
                      title="Signed in with Google"
                    >
                      <GoogleIcon className="w-2.5 h-2.5" />
                    </div>
                  )}
                </div>

                {/* User Name */}
                <span className="hidden sm:inline-block text-xs font-semibold text-[#F2F0EF] max-w-[120px] truncate">
                  {studentName.split(' ')[0]}
                </span>

                <ChevronDown className={`w-3.5 h-3.5 text-[#BBBDBC] transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
              </button>

              {/* Profile Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-3 w-64 bg-[#0d171f] rounded-2xl border border-[#245F73]/50 shadow-2xl shadow-black/80 z-50 p-2.5 animate-slide-up backdrop-blur-xl">
                  {/* User Info Header */}
                  <div className="p-3 bg-[#142833]/80 rounded-xl border border-[#245F73]/30 mb-2">
                    <div className="flex items-center gap-3">
                      {profilePicture && !imgError ? (
                        <img
                          src={profilePicture}
                          alt={studentName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-[#3892ad]/60"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#245F73] to-[#3892ad] text-white font-bold flex items-center justify-center text-sm border border-[#3892ad]/60">
                          {studentName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="overflow-hidden flex-1">
                        <p className="text-xs font-bold text-white truncate">{studentName}</p>
                        <p className="text-[11px] text-[#BBBDBC] truncate">{studentEmail}</p>
                      </div>
                    </div>

                    {isGoogleUser && (
                      <div className="mt-2.5 pt-2 border-t border-[#245F73]/30 flex items-center gap-1.5 text-[10px] font-medium text-emerald-400">
                        <GoogleIcon className="w-3 h-3" />
                        <span>Connected via Google Account</span>
                      </div>
                    )}
                  </div>

                  {/* Primary CTA: Go to Dashboard */}
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/dashboard'); }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#245F73] to-[#1e4d5e] hover:from-[#2c728a] hover:to-[#245F73] rounded-xl transition-all shadow-md mb-1.5 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4 text-cyan-300" />
                      <span>Go to Dashboard</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  {/* Secondary Links */}
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/roadmap'); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-white hover:bg-[#142833] rounded-xl transition-colors cursor-pointer"
                  >
                    <Route className="w-4 h-4 text-cyan-400" />
                    <span>Learning Roadmap</span>
                  </button>

                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-white hover:bg-[#142833] rounded-xl transition-colors cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[#3892ad]" />
                    <span>Student Profile</span>
                  </button>

                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#BBBDBC] hover:text-white hover:bg-[#142833] rounded-xl transition-colors cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-zinc-400" />
                    <span>Settings</span>
                  </button>

                  <div className="my-1.5 border-t border-[#1d3a47]" />

                  {/* Sign Out */}
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Sign In Button if not logged in */
            <Button
              variant="outline"
              size="sm"
              onClick={() => { window.scrollTo(0, 0); navigate('/login'); }}
              className="border-[#1d3a47] text-[#F2F0EF] hover:bg-[#245F73]/20 cursor-pointer"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
