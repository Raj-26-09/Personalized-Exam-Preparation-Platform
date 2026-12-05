import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analyticsService, progressService } from '../services/api';
import { 
  ChartNoAxesCombined, 
  Sparkles, 
  TrendingUp, 
  PieChart as PieIcon,
  CheckCircle2,
  Clock,
  Flame,
  BookOpen
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ProgressRing } from '../components/ui/ProgressRing';
import { DonutChart, LineChart } from '../components/ui/Charts';

export default function Analytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'syllabus' ? 'syllabus' : 'performance';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Analytics data state
  const [data, setData] = useState({
    studyConsistencyScore: 0,
    averageAccuracy: 0,
    totalPracticeAttempted: 0,
    correctAttempts: 0,
    difficultyDistribution: [],
    monthlyTrend: [],
    aiInsights: []
  });

  // Progress & Syllabus data state
  const [progressMetrics, setProgressMetrics] = useState({
    overall_percentage: 0,
    topics_completed: 0,
    total_topics: 0,
    study_hours_total: 0,
    current_streak_days: 0,
    pending_topics: 0
  });
  const [subjectProgress, setSubjectProgress] = useState([]);

  const [loading, setLoading] = useState(true);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  useEffect(() => {
    async function loadAllData() {
      setLoading(true);
      try {
        const [aRes, pRes, sRes] = await Promise.allSettled([
          analyticsService.getOverview(),
          progressService.getOverallProgress(),
          progressService.getSubjectProgress()
        ]);

        if (aRes.status === 'fulfilled' && aRes.value) {
          const res = aRes.value;
          setData({
            studyConsistencyScore: res.study_consistency_score ?? 0,
            averageAccuracy: res.average_accuracy ?? 0,
            totalPracticeAttempted: res.total_practice_attempted ?? 0,
            correctAttempts: res.correct_attempts ?? 0,
            difficultyDistribution: res.difficulty_distribution || [],
            monthlyTrend: res.monthly_trend || [],
            aiInsights: res.ai_insights || []
          });
        }

        if (pRes.status === 'fulfilled' && pRes.value) {
          setProgressMetrics(pRes.value);
        }

        if (sRes.status === 'fulfilled' && sRes.value) {
          setSubjectProgress(sRes.value || []);
        }
      } catch (err) {
        console.warn("Using fallback analytics & progress data:", err.message);
      } finally {
        setLoading(false);
      }
    }
    loadAllData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] }}
      className="space-y-8 pb-8 text-[#F2F0EF]"
    >
      {/* Header & Segmented Tab Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={ChartNoAxesCombined}>ANALYTICS & PROGRESS</Badge>
          <h1 className="text-2xl font-extrabold text-[#F2F0EF] mt-1 tracking-tight">
            Performance Insights & Mastery
          </h1>
          <p className="text-xs text-[#BBBDBC]">
            Track practice accuracy, study consistency, and curriculum syllabus completion in one unified hub.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center p-1.5 rounded-2xl bg-[#0e1921] border border-[#1d3a47] text-xs font-bold shrink-0 shadow-sm">
          <button
            onClick={() => handleTabChange('performance')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'performance'
                ? 'bg-[#245F73] text-[#F2F0EF] shadow-md shadow-[#245F73]/30 border border-[#3892ad]/50'
                : 'text-[#BBBDBC] hover:text-[#F2F0EF]'
            }`}
          >
            <ChartNoAxesCombined className="w-3.5 h-3.5" />
            <span>Performance & Accuracy</span>
          </button>
          <button
            onClick={() => handleTabChange('syllabus')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'syllabus'
                ? 'bg-[#245F73] text-[#F2F0EF] shadow-md shadow-[#245F73]/30 border border-[#3892ad]/50'
                : 'text-[#BBBDBC] hover:text-[#F2F0EF]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Syllabus Mastery</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-8 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-28 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/60" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 h-80 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/60" />
            <div className="lg:col-span-7 h-80 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/60" />
          </div>
        </div>
      ) : activeTab === 'performance' ? (
        <>
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-6 space-y-2 border-l-4 border-l-[#245F73]">
              <span className="text-xs font-semibold text-[#869ab8]">Study Consistency Score</span>
              <p className="text-3xl font-extrabold text-[#F2F0EF]">{data.studyConsistencyScore} / 100</p>
              <span className="text-[10px] text-emerald-400 font-bold">Top 5% Aspirant Pace</span>
            </Card>

            <Card className="p-6 space-y-2 border-l-4 border-l-emerald-500">
              <span className="text-xs font-semibold text-[#869ab8]">Average Practice Accuracy</span>
              <p className="text-3xl font-extrabold text-emerald-400">{data.averageAccuracy}%</p>
              <span className="text-[10px] text-[#869ab8]">{data.correctAttempts} / {data.totalPracticeAttempted} Questions Correct</span>
            </Card>

            <Card className="p-6 space-y-2 border-l-4 border-l-amber-500">
              <span className="text-xs font-semibold text-[#869ab8]">Total Practice Solved</span>
              <p className="text-3xl font-extrabold text-[#F2F0EF]">{data.totalPracticeAttempted}</p>
              <span className="text-[10px] text-amber-400 font-bold">GATE CSE Previous Years</span>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Card className="lg:col-span-5 p-6 space-y-4 transform-gpu">
              <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
                <h3 className="text-sm font-bold text-[#F2F0EF]">Question Difficulty Breakdown</h3>
                <PieIcon className="w-4 h-4 text-[#869ab8]" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <DonutChart data={data.difficultyDistribution} />
              </div>
            </Card>

            <Card className="lg:col-span-7 p-6 space-y-4 transform-gpu">
              <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
                <h3 className="text-sm font-bold text-[#F2F0EF]">Weekly Completion Trend</h3>
                <TrendingUp className="w-4 h-4 text-[#869ab8]" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <LineChart data={data.monthlyTrend} />
              </div>
            </Card>
          </div>

          {/* AI Insights Section */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-3">
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#64c4e3]" /> AI Performance Insights
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.isArray(data.aiInsights) && data.aiInsights.map((insight, idx) => (
                <div key={insight.id || idx} className="p-4 rounded-xl bg-[#080d12]/80 border border-[#1d3a47]/80 space-y-2 text-xs">
                  <Badge variant={insight.type === 'STRENGTH' ? 'green' : insight.type === 'FOCUS' ? 'amber' : 'blue'}>
                    {insight.type}
                  </Badge>
                  <h4 className="font-bold text-[#F2F0EF]">{insight.title}</h4>
                  <p className="text-[#BBBDBC] leading-relaxed">{insight.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : (
        /* Syllabus & Subject Mastery Tab */
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Card className="lg:col-span-4 p-8 flex flex-col items-center justify-center text-center space-y-4 shadow-md">
              <ProgressRing percentage={progressMetrics.overall_percentage} size={150} strokeWidth={12} label="Syllabus" />
              <div>
                <h3 className="font-bold text-lg text-[#F2F0EF]">Overall GATE CSE Mastery</h3>
                <p className="text-xs text-[#BBBDBC] mt-1">
                  {progressMetrics.topics_completed} of {progressMetrics.total_topics} Core Topics Completed
                </p>
              </div>
            </Card>

            {/* 4 Cards Grid */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="p-5 space-y-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span className="text-[11px] font-semibold text-[#869ab8] block">Topics Completed</span>
                <p className="text-2xl font-extrabold text-[#F2F0EF]">{progressMetrics.topics_completed}</p>
                <span className="text-[10px] text-emerald-400 font-bold">{progressMetrics.overall_percentage}% Syllabus</span>
              </Card>

              <Card className="p-5 space-y-2">
                <Clock className="w-5 h-5 text-[#3892ad]" />
                <span className="text-[11px] font-semibold text-[#869ab8] block">Study Hours</span>
                <p className="text-2xl font-extrabold text-[#F2F0EF]">{progressMetrics.study_hours_total}h</p>
                <span className="text-[10px] text-[#64c4e3] font-bold">Target: 120h</span>
              </Card>

              <Card className="p-5 space-y-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <span className="text-[11px] font-semibold text-[#869ab8] block">Study Streak</span>
                <p className="text-2xl font-extrabold text-[#F2F0EF]">{progressMetrics.current_streak_days} Days</p>
                <span className="text-[10px] text-amber-400 font-bold">Active Momentum</span>
              </Card>

              <Card className="p-5 space-y-2">
                <BookOpen className="w-5 h-5 text-[#64c4e3]" />
                <span className="text-[11px] font-semibold text-[#869ab8] block">Pending Topics</span>
                <p className="text-2xl font-extrabold text-[#F2F0EF]">{progressMetrics.pending_topics}</p>
                <span className="text-[10px] text-[#3892ad] font-bold">Remaining</span>
              </Card>
            </div>
          </div>

          {/* Subject Progress Section */}
          <Card className="p-6 space-y-6">
            <h3 className="text-base font-bold text-[#F2F0EF]">Subject-wise Mastery</h3>
            <div className="space-y-4">
              {subjectProgress.map((subj) => (
                <div key={subj.id || subj.subject_name} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#BBBDBC]">{subj.subject_name}</span>
                    <span className="text-[#64c4e3] font-bold">{subj.progress_percentage}%</span>
                  </div>
                  <ProgressBar percentage={subj.progress_percentage} height={8} />
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </motion.div>
  );
}
