import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';

export default function PublicNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (e, targetId) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${targetId}`);
    }
  };

  const handleStartPreparation = () => {
    window.scrollTo(0, 0);
    navigate('/exams');
  };

  return (
    <header className="h-20 bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-4 md:px-8 transition-colors">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
        {/* Brand Logo */}
        <a 
          href="#home" 
          onClick={(e) => handleNavClick(e, 'home')}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="p-2.5 bg-black dark:bg-white rounded-xl text-white dark:text-black shadow-md">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white block">
              Exam Preparation Platform
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
              GATE CSE Platform
            </span>
          </div>
        </a>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <a 
            href="#features" 
            onClick={(e) => handleNavClick(e, 'features')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Features
          </a>
          <a 
            href="#how-it-works" 
            onClick={(e) => handleNavClick(e, 'how-it-works')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            How It Works
          </a>
          <a 
            href="#about" 
            onClick={(e) => handleNavClick(e, 'about')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            About
          </a>
          <a 
            href="#technology" 
            onClick={(e) => handleNavClick(e, 'technology')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Technology
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => { window.scrollTo(0, 0); navigate('/login'); }}>
            Log In
          </Button>
          <Button variant="primary" size="sm" icon={ArrowRight} iconPosition="right" onClick={handleStartPreparation}>
            Start Preparation
          </Button>
        </div>
      </div>
    </header>
  );
}
