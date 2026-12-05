import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Route, ArrowRight, Award } from 'lucide-react';

export default function DashboardWelcome({
  studentName = 'Student',
  examTitle = 'Competitive Exam',
  prepCategory = 'INTERMEDIATE',
  streakDays = 0
}) {
  const navigate = useNavigate();
  const firstName = studentName?.split(' ')?.[0] || 'Student';

  // Dynamic greeting based on current local hour
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-[#0e1921]/90 border border-[#1d3a47]/90 px-6 py-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 transform-gpu"
    >
      <div className="space-y-1.5 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/exams')}
            title="Click to change target exam"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#245F73]/30 hover:bg-[#245F73]/50 text-[#64c4e3] border border-[#3892ad]/40 shadow-sm transition-colors cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#3892ad] animate-pulse" />
            <span>{examTitle}</span>
          </button>

          {prepCategory && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#733E24]/30 text-amber-300 border border-[#733E24]/60 shadow-sm">
              <Award className="w-3 h-3 text-amber-400" />
              {prepCategory}
            </span>
          )}

          {streakDays > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25 shadow-sm">
              🔥 {streakDays} Day Streak
            </span>
          )}
        </div>

        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#F2F0EF]">
          {timeGreeting}, {firstName} 👋
        </h1>
        <p className="text-xs text-[#BBBDBC]">
          Let's continue your <strong className="text-[#F2F0EF] font-semibold">{examTitle}</strong> preparation today.
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={() => navigate('/roadmap')}
          className="py-2 px-3.5 rounded-xl font-semibold text-xs text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#080d12]/80 hover:bg-[#14232e] border border-[#1d3a47] hover:border-[#3892ad]/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Route className="w-3.5 h-3.5 text-[#64c4e3]" />
          <span>Roadmap</span>
        </button>
        <button
          onClick={() => navigate('/planner')}
          className="py-2 px-3.5 rounded-xl font-semibold text-xs text-[#64c4e3] hover:text-[#F2F0EF] bg-[#245F73]/25 hover:bg-[#245F73]/40 border border-[#3892ad]/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <span>Daily Schedule</span>
        </button>
      </div>
    </div>
  );
}
