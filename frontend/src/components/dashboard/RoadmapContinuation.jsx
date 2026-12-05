import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Route, ArrowRight, BookOpen } from 'lucide-react';
import { ProgressBar } from '../ui/ProgressBar';

export default function RoadmapContinuation({
  subject = 'Operating Systems',
  topic = 'CPU Scheduling',
  progress = 72,
  completedCount = 3,
  totalCount = 5
}) {
  const navigate = useNavigate();

  return (
    <div className="p-5 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-4 shadow-xl flex flex-col justify-between h-full transform-gpu">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
          <div className="flex items-center gap-2">
            <Route className="w-4 h-4 text-[#64c4e3]" />
            <h3 className="text-sm font-bold text-[#F2F0EF]">Continue Your Roadmap</h3>
          </div>
          <span className="text-[10px] text-[#64c4e3] font-bold bg-[#245F73]/25 px-2.5 py-0.5 rounded-full border border-[#3892ad]/40">
            {progress}% Complete
          </span>
        </div>

        <div className="space-y-2 p-3.5 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]/80">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64c4e3] bg-[#245F73]/30 px-2 py-0.5 rounded-md border border-[#3892ad]/30">
              {subject}
            </span>
          </div>

          <h4 className="text-base font-bold text-[#F2F0EF]">
            {topic}
          </h4>

          <div className="pt-1.5 space-y-1.5">
            <div className="flex justify-between text-xs text-[#BBBDBC] font-medium">
              <span>Current Progress</span>
              <span className="text-[#F2F0EF] font-bold">{progress}%</span>
            </div>
            <ProgressBar percentage={progress} height={6} color="blue" />
            <p className="text-[11px] text-[#869ab8]">
              {completedCount} of {totalCount} topics completed in this subject
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={() => navigate('/roadmap')}
        className="w-full pt-3 border-t border-[#1d3a47]/80 flex items-center justify-between text-xs font-semibold text-[#64c4e3] hover:text-[#F2F0EF] transition-colors cursor-pointer group mt-2"
      >
        <span>Continue Roadmap</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}
