import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import { progressService } from '../services/api';
import { 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Flame, 
  BookOpen, 
  Award,
  Sparkles,
  BarChart2,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ProgressRing } from '../components/ui/ProgressRing';

export default function ProgressDashboard() {
  const { student } = useStudent();
  const [metrics, setMetrics] = useState({
    overall_percentage: 68,
    topics_completed: 24,
    total_topics: 42,
    study_hours_total: 42.0,
    current_streak_days: 7,
    pending_topics: 18
  });
  const [subjectProgress, setSubjectProgress] = useState([
    { id: '1', subject_name: 'DBMS', progress_percentage: 83 },
    { id: '2', subject_name: 'Programming & Data Structures', progress_percentage: 74 },
    { id: '3', subject_name: 'Operating Systems', progress_percentage: 58 },
    { id: '4', subject_name: 'Computer Networks', progress_percentage: 46 }
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProgress() {
      setLoading(true);
      try {
        const mData = await progressService.getOverallProgress();
        if (mData) setMetrics(mData);
        const sData = await progressService.getSubjectProgress();
        if (sData) setSubjectProgress(sData);
      } catch (err) {
        console.warn("Using fallback progress state:", err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProgress();
  }, []);

  return (
    <div className="space-y-8 pb-8">
      {/* Page Header */}
      <div>
        <Badge variant="blue" icon={TrendingUp}>PROGRESS TRACKING</Badge>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          Your Preparation Mastery & Completion
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Real-time visibility into overall GATE CSE syllabus completion and subject progress.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <>
          {/* Hero Overview Ring & Key Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Card className="lg:col-span-4 p-8 flex flex-col items-center justify-center text-center space-y-4 shadow-md">
              <ProgressRing percentage={metrics.overall_percentage} size={150} strokeWidth={12} label="Syllabus" />
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Overall GATE CSE Mastery</h3>
                <p className="text-xs text-slate-500 mt-1">{metrics.topics_completed} of {metrics.total_topics} Core Topics Completed</p>
              </div>
            </Card>

            {/* 4 Cards Grid */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="p-5 space-y-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span className="text-[11px] font-semibold text-slate-400 block">Topics Completed</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.topics_completed}</p>
                <span className="text-[10px] text-emerald-600 font-bold">{metrics.overall_percentage}% Syllabus</span>
              </Card>

              <Card className="p-5 space-y-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="text-[11px] font-semibold text-slate-400 block">Study Hours</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.study_hours_total}h</p>
                <span className="text-[10px] text-blue-600 font-bold">Target: 120h</span>
              </Card>

              <Card className="p-5 space-y-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <span className="text-[11px] font-semibold text-slate-400 block">Study Streak</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.current_streak_days} Days</p>
                <span className="text-[10px] text-amber-600 font-bold">Active Momentum</span>
              </Card>

              <Card className="p-5 space-y-2">
                <BookOpen className="w-5 h-5 text-indigo-500" />
                <span className="text-[11px] font-semibold text-slate-400 block">Pending Topics</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{metrics.pending_topics}</p>
                <span className="text-[10px] text-indigo-600 font-bold">Remaining</span>
              </Card>
            </div>
          </div>

          {/* Subject Progress Section */}
          <Card className="p-6 space-y-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Subject-wise Mastery</h3>
            <div className="space-y-4">
              {subjectProgress.map((subj) => (
                <div key={subj.id || subj.subject_name} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800 dark:text-slate-200">{subj.subject_name}</span>
                    <span className="text-blue-600 dark:text-blue-400 font-bold">{subj.progress_percentage}%</span>
                  </div>
                  <ProgressBar percentage={subj.progress_percentage} height={8} />
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
