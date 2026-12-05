import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, ArrowRight, Award } from 'lucide-react';

export default function RecentPerformanceCard({
  recentSessions = []
}) {
  const navigate = useNavigate();

  const sessions = recentSessions || [];

  const averageScore = sessions.length > 0
    ? Math.round(sessions.reduce((acc, s) => acc + s.score, 0) / sessions.length)
    : 0;

  return (
    <div className="p-5 rounded-3xl bg-[#0e1921] border border-[#1d3a47]/90 space-y-4 shadow-xl flex flex-col justify-between h-full transform-gpu">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#64c4e3]" />
            <h3 className="text-sm font-bold text-[#F2F0EF]">Your Performance</h3>
          </div>
          {sessions.length > 0 && (
            <span className="text-[10px] text-emerald-300 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/25">
              Avg {averageScore}%
            </span>
          )}
        </div>

        {sessions.length === 0 ? (
          <div className="h-28 flex flex-col items-center justify-center text-center p-3 bg-[#080d12]/60 rounded-2xl border border-[#1d3a47]/70 text-xs text-[#869ab8]">
            <span>No assessment sessions recorded yet.</span>
            <span className="text-[10px] text-[#64c4e3] mt-1">Start a practice problem to see live scores!</span>
          </div>
        ) : (
          /* Minimal Bar Chart */
          <div className="space-y-2 pt-1">
            <div className="h-36 flex items-end justify-between gap-3 px-3 pt-3 pb-3 bg-[#080d12]/60 rounded-2xl border border-[#1d3a47]/70">
              {sessions.map((item, idx) => {
                const heightPercent = Math.max(15, Math.min(100, item.score));
                const isHighest = item.score >= 80;

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group cursor-default">
                    {/* Score Tooltip on Hover */}
                    <span className="text-[10px] font-bold text-[#F2F0EF] opacity-0 group-hover:opacity-100 transition-opacity h-4 flex items-center justify-center shrink-0">
                      {item.score}%
                    </span>

                    {/* Bar Track Container */}
                    <div className="w-full max-w-[28px] bg-[#1d3a47]/60 rounded-t-lg overflow-hidden flex items-end flex-1 my-1.5">
                      <div 
                        className={`w-full rounded-t-lg transition-all duration-300 ${
                          isHighest 
                            ? 'bg-gradient-to-t from-[#245F73] to-[#3892ad] shadow-[0_0_8px_rgba(56,146,173,0.4)]' 
                            : 'bg-gradient-to-t from-[#142936] to-[#245F73]'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>

                    {/* Date/Label */}
                    <span className="text-[11px] text-[#869ab8] font-semibold text-center whitespace-nowrap shrink-0 leading-normal select-none">
                      {item.date}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-[#869ab8] text-center pt-1">
              Recent practice accuracy trend across last {sessions.length} sessions
            </p>
          </div>
        )}
      </div>

      <button
        onClick={() => navigate('/analytics')}
        className="w-full pt-3 border-t border-[#1d3a47]/80 flex items-center justify-between text-xs font-semibold text-[#64c4e3] hover:text-[#F2F0EF] transition-colors cursor-pointer group mt-2"
      >
        <span>Deep Performance Analytics</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}
