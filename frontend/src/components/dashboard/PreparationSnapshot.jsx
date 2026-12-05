import React from 'react';
import { TrendingUp, CheckCircle2, Flame, AlertCircle } from 'lucide-react';
import { ProgressBar } from '../ui/ProgressBar';

export default function PreparationSnapshot({ metrics = {}, weakCount = 0 }) {
  const overallPercent = typeof metrics.overall_completion_percentage === 'number'
    ? Math.round(metrics.overall_completion_percentage)
    : 0;
  const topicsDone = metrics.topics_completed ?? 0;
  const totalTopics = metrics.total_topics ?? 0;
  const streak = metrics.current_streak_days ?? 0;
  const weakTopicsCount = weakCount ?? metrics.pending_topics ?? 0;

  return (
    <section aria-label="Preparation Snapshot" className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#869ab8] uppercase tracking-wider">
          Preparation Snapshot
        </h3>
        <span className="text-[11px] text-[#BBBDBC] flex items-center gap-1.5 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Metrics
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1: Overall Progress */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-2.5 shadow-sm transform-gpu">
          <div className="flex items-center justify-between text-xs text-[#BBBDBC] font-semibold">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#64c4e3]" />
              Overall Progress
            </span>
            <span className="text-[#64c4e3] font-bold">{overallPercent}%</span>
          </div>
          <ProgressBar percentage={overallPercent} height={6} color="blue" />
          <p className="text-[10px] text-[#869ab8]">Syllabus coverage completed</p>
        </div>

        {/* Metric 2: Topics Completed */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-2.5 shadow-sm transform-gpu">
          <div className="flex items-center justify-between text-xs text-[#BBBDBC] font-semibold">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Topics Completed
            </span>
            <span className="text-emerald-300 font-bold">{topicsDone} / {totalTopics}</span>
          </div>
          <ProgressBar percentage={totalTopics > 0 ? Math.round((topicsDone / totalTopics) * 100) : 0} height={6} color="green" />
          <p className="text-[10px] text-[#869ab8]">Curriculum modules passed</p>
        </div>

        {/* Metric 3: Study Streak */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-2.5 shadow-sm transform-gpu">
          <div className="flex items-center justify-between text-xs text-[#BBBDBC] font-semibold">
            <span className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Study Streak
            </span>
            <span className="text-amber-300 font-bold">{streak} Days</span>
          </div>
          <div className="flex items-center gap-1 pt-1">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <div 
                key={day} 
                className={`flex-1 h-1.5 rounded-full ${
                  streak > 0 && day <= (streak % 7 === 0 ? 7 : streak % 7) ? 'bg-amber-400' : 'bg-[#1d3a47]'
                }`} 
              />
            ))}
          </div>
          <p className="text-[10px] text-[#869ab8]">Active daily consistency</p>
        </div>

        {/* Metric 4: Weak Topics */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-2.5 shadow-sm transform-gpu">
          <div className="flex items-center justify-between text-xs text-[#BBBDBC] font-semibold">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              Weak Topics
            </span>
            <span className="text-rose-300 font-bold">{weakTopicsCount} Topics</span>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1">
            <span className="text-rose-300/90 font-medium">Needs Attention</span>
            <span className="text-[10px] text-[#869ab8]">Targeted practice</span>
          </div>
          <p className="text-[10px] text-[#869ab8]">Targeted review recommended</p>
        </div>
      </div>
    </section>
  );
}
