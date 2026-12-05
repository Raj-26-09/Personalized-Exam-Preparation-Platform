import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Clock, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

export default function TodaysFocus({
  recommendedTopic = null,
  activeTask = null
}) {
  const navigate = useNavigate();

  // If no task or recommended topic is ready, show helpful caught-up state
  if (!recommendedTopic && !activeTask) {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c1820] via-[#0e1f2b] to-[#080d12] border border-[#1d3a47] p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>ALL CAUGHT UP!</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#F2F0EF]">
            You're All Caught Up!
          </h2>
          <p className="text-xs sm:text-sm text-[#BBBDBC] max-w-xl">
            Choose a new topic from your curriculum roadmap or take a practice assessment to keep your streak active.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('/roadmap')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-[#245F73] to-[#1a4b5b] hover:from-[#2c748c] hover:to-[#245F73] text-[#F2F0EF] shadow-lg shadow-[#245F73]/25 border border-[#3892ad]/40 cursor-pointer transform-gpu transition-all active:scale-95"
            >
              <span>Explore Roadmap</span>
              <ArrowRight className="w-4 h-4 text-[#64c4e3]" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const subjectName = activeTask?.subject || recommendedTopic?.subject_name || 'Operating Systems';
  const topicTitle = activeTask?.title || recommendedTopic?.topic_title || recommendedTopic?.topic_name || 'CPU Scheduling';
  const estimatedTime = activeTask?.durationMinutes 
    ? `${activeTask.durationMinutes} min estimated`
    : (recommendedTopic?.estimated_time || '45 min estimated');
  const reason = recommendedTopic?.reason || 'Continue from where you left off. Complete concept review and practice standard questions.';

  const handleContinue = () => {
    if (recommendedTopic?.topic_id || topicTitle) {
      const params = new URLSearchParams();
      if (topicTitle) params.set('topic', topicTitle);
      if (recommendedTopic?.topic_id) params.set('topic_id', recommendedTopic.topic_id);
      navigate(`/practice?${params.toString()}`);
    } else {
      navigate('/roadmap');
    }
  };

  return (
    <section 
      aria-label="Today's Primary Focus"
      className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c1820] via-[#102433] to-[#080d12] border-2 border-[#3892ad]/60 hover:border-[#64c4e3]/80 p-6 sm:p-8 shadow-2xl transition-colors duration-300 transform-gpu"
    >
      {/* Subtle ambient lighting */}
      <div className="pointer-events-none absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle,rgba(56,146,173,0.2)_0%,transparent_70%)]" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 w-72 h-72 bg-[radial-gradient(circle,rgba(36,95,115,0.2)_0%,transparent_70%)]" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3.5 max-w-2xl">
          {/* Tag & Time */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#245F73]/40 text-[#64c4e3] border border-[#3892ad]/50 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>TODAY'S FOCUS</span>
            </span>

            <span className="inline-flex items-center gap-1.5 text-xs text-[#BBBDBC] font-medium bg-[#080d12]/70 px-2.5 py-1 rounded-lg border border-[#1d3a47]">
              <Clock className="w-3.5 h-3.5 text-[#64c4e3]" />
              <span>{estimatedTime}</span>
            </span>
          </div>

          {/* Subject & Topic */}
          <div>
            <span className="text-xs font-bold text-[#64c4e3] uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <Layers className="w-3.5 h-3.5 text-[#3892ad]" />
              {subjectName}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#F2F0EF] tracking-tight">
              {topicTitle}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#BBBDBC] leading-relaxed">
            {reason}
          </p>
        </div>

        {/* Primary CTA */}
        <div className="shrink-0 flex flex-col items-start md:items-end gap-2.5">
          <button
            onClick={handleContinue}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-black text-sm text-[#F2F0EF] bg-gradient-to-r from-[#245F73] via-[#2c748c] to-[#1a4b5b] hover:brightness-110 shadow-xl shadow-[#245F73]/35 border border-[#64c4e3]/50 cursor-pointer transform-gpu transition-all active:scale-95"
          >
            <span>Continue Learning</span>
            <ArrowRight className="w-4 h-4 text-[#F2F0EF]" />
          </button>
          <span className="text-[11px] text-[#869ab8] font-medium">
            Continue from where you left off
          </span>
        </div>
      </div>
    </section>
  );
}
