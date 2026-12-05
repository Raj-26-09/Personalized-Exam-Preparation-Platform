import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  ArrowUpRight, 
  Sparkles, 
  ChevronUp, 
  Route, 
  Brain 
} from 'lucide-react';

export default function StickyRevealFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryColor = "#F2F0EF";
  const accentColor = "#245F73";
  const mutedColor = "#BBBDBC";

  return (
    <footer className="relative w-full h-full flex flex-col justify-between overflow-hidden border-t select-none transition-colors duration-500 bg-gradient-to-b from-zinc-950 via-black to-[#050508] text-white border-zinc-800">
      {/* Ambient Aurora Glow Lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-[350px] w-[500px] rounded-full transition-opacity duration-500 transform-gpu"
        style={{
          background: `radial-gradient(ellipse at center, ${accentColor}25 0%, ${accentColor}08 45%, transparent 70%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 right-1/4 h-[300px] w-[450px] rounded-full transition-opacity duration-500 transform-gpu"
        style={{
          background: `radial-gradient(ellipse at center, ${accentColor}18 0%, ${accentColor}05 45%, transparent 70%)`,
        }}
      />

      {/* Main Footer Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 sm:px-8 lg:px-12 pt-16 pb-8 flex-1 flex flex-col justify-between">
        
        {/* Top Bar: Brand, Status, & Quick Action */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b items-start border-zinc-800/80">
          
          {/* Brand & Mission Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className="p-2.5 rounded-xl text-white shadow-lg transition-colors duration-500"
                style={{
                  background: `linear-gradient(135deg, #245F73, #163e4c)`,
                  boxShadow: `0 8px 20px rgba(36, 95, 115, 0.3)`,
                }}
              >
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Exam Preparation Platform
              </span>
            </div>
            
            <p className="text-sm leading-relaxed max-w-sm text-zinc-400">
              Adaptive, structured exam preparation engineered around your current knowledge level, syllabus weightage, and learning velocity.
            </p>

            {/* Live Operational Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border bg-zinc-900 border-zinc-800 text-zinc-300">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: accentColor }}
              />
              <span>All platform engines operational</span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            
            {/* Column 1: Platform & Workflow */}
            <div className="space-y-3">
              <h4
                className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 text-[#245F73]"
              >
                <Route className="w-3.5 h-3.5" />
                <span>Preparation</span>
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-400">
                <li>
                  <Link to="/exams" className="transition-colors flex items-center gap-1 group hover:text-white">
                    <span>Choose Target Exam</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
                <li>
                  <a href="#how-it-works" className="transition-colors hover:text-white">
                    Diagnostic Overview
                  </a>
                </li>
                <li>
                  <a href="#features" className="transition-colors hover:text-white">
                    Adaptive Roadmaps
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition-colors hover:text-white">
                    Structured Study Planner
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2: Capabilities */}
            <div className="space-y-3">
              <h4
                className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 text-[#245F73]"
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Capabilities</span>
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-400">
                <li>
                  <a href="#features" className="transition-colors hover:text-white">
                    Adaptive Testing Engine
                  </a>
                </li>
                <li>
                  <a href="#features" className="transition-colors hover:text-white">
                    Topic Recommendations
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition-colors hover:text-white">
                    6-Step Workflow
                  </a>
                </li>
                <li>
                  <a href="#features" className="transition-colors hover:text-white">
                    Learning Analytics
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Student Portal & Account */}
            <div className="space-y-3">
              <h4
                className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 text-white"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Student Portal</span>
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-400">
                <li>
                  <Link to="/login" className="transition-colors flex items-center gap-1.5 font-bold text-white hover:text-[#3892ad]">
                    <span>Log In to Account</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition-colors hover:text-white">
                    Create New Account
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="transition-colors hover:text-white">
                    About The Platform
                  </Link>
                </li>
              </ul>
            </div>

          </div>
        </div>

        {/* Large Backdrop Typography Mask */}
        <div className="relative overflow-hidden py-6 flex items-center justify-center pointer-events-none">
          <span className="font-black tracking-tighter text-[8vw] leading-none text-transparent bg-clip-text bg-gradient-to-b from-zinc-700/30 via-zinc-800/10 to-transparent">
            EXAM PREP PLATFORM
          </span>
        </div>

        {/* Bottom Sub-Footer: Copyright & Scroll to Top */}
        <div className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs border-zinc-900 text-zinc-500">
          <div className="flex items-center gap-2">
            <span>© 2026 Exam Preparation Platform.</span>
            <span>•</span>
            <span className="text-zinc-400">Tailored for Competitive Exam Aspirants.</span>
          </div>

          {/* Smooth Scroll to Top Button */}
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-600"
          >
            <span>Back to top</span>
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}

