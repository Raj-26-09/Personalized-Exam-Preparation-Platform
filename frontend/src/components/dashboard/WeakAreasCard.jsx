import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, ArrowRight, Sparkles } from 'lucide-react';
import { ProgressBar } from '../ui/ProgressBar';

export default function WeakAreasCard({
  weakTopics = []
}) {
  const navigate = useNavigate();

  const items = Array.isArray(weakTopics) ? weakTopics : [];

  const handlePractice = (topic) => {
    navigate(`/practice?topic=${encodeURIComponent(topic.name || topic.subject || 'CPU Scheduling')}`);
  };

  return (
    <div className="p-5 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-4 shadow-xl flex flex-col justify-between h-full transform-gpu">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-[#F2F0EF]">Topics to Strengthen</h3>
          </div>
          <span className="text-[10px] text-amber-300 font-semibold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/30">
            Focus Areas
          </span>
        </div>

        <div className="space-y-2.5">
          {items.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#080d12]/60 border border-[#1d3a47]/70 text-center text-xs text-[#869ab8]">
              No subject mastery data recorded yet. Start studying topics to track focus areas!
            </div>
          ) : items.map((item, idx) => {
            const mastery = item.mastery ?? item.progress ?? 0;
            const encouragement = item.encouragingText || (
              mastery >= 60 ? "Almost mastered" : mastery >= 48 ? "You're getting there" : "Needs more practice"
            );

            return (
              <div
                key={item.id || idx}
                className="p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]/80 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#F2F0EF] truncate">{item.name}</h4>
                    <span className="text-[10px] font-medium text-amber-300/90 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      {encouragement}
                    </span>
                  </div>

                  <button
                    onClick={() => handlePractice(item)}
                    className="px-3 py-1 rounded-xl text-[11px] font-bold bg-[#245F73]/30 hover:bg-[#245F73]/60 text-[#64c4e3] hover:text-[#F2F0EF] border border-[#3892ad]/40 transition-colors cursor-pointer shrink-0"
                  >
                    Practice
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[#BBBDBC]">
                    <span>Mastery</span>
                    <span className="font-bold text-[#F2F0EF]">{mastery}%</span>
                  </div>
                  <ProgressBar percentage={mastery} height={5} color={mastery >= 60 ? 'blue' : 'amber'} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => navigate('/analytics')}
        className="w-full pt-3 border-t border-[#1d3a47]/80 flex items-center justify-between text-xs font-semibold text-[#64c4e3] hover:text-[#F2F0EF] transition-colors cursor-pointer group mt-2"
      >
        <span>View Mastery Breakdown</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}
