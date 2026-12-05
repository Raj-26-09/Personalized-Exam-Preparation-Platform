import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStudent } from '../context/StudentContext';
import { 
  dashboardService, 
  progressService, 
  recommendationService, 
  curriculumService,
  roadmapService
} from '../services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

import DashboardWelcome from '../components/dashboard/DashboardWelcome';
import TodaysFocus from '../components/dashboard/TodaysFocus';
import PreparationSnapshot from '../components/dashboard/PreparationSnapshot';
import RoadmapContinuation from '../components/dashboard/RoadmapContinuation';
import WeakAreasCard from '../components/dashboard/WeakAreasCard';
import RecentPerformanceCard from '../components/dashboard/RecentPerformanceCard';
import RecommendedResources from '../components/dashboard/RecommendedResources';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton';

const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] },
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { student, selectedExam, prepCategory, addToast } = useStudent();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Real live data states
  const [metrics, setMetrics] = useState({
    overall_completion_percentage: 0,
    topics_completed: 0,
    total_topics: 0,
    study_hours_total: 0,
    current_streak_days: 0,
    practice_accuracy: 0,
    pending_topics: 0
  });
  const [recommendedTopic, setRecommendedTopic] = useState(null);
  const [subjectMastery, setSubjectMastery] = useState([]);
  const [roadmapProgress, setRoadmapProgress] = useState({
    subject: '',
    topic: '',
    progress: 0,
    completedCount: 0,
    totalCount: 0
  });
  const [recentSessions, setRecentSessions] = useState([]);
  const [recommendedResources, setRecommendedResources] = useState([]);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      // Parallelize all backend fetches to eliminate sequential network stalling
      const [dashSettled, progSettled, recSettled, subjSettled, resSettled, roadSettled] = await Promise.allSettled([
        dashboardService.getDashboard(),
        progressService.getOverallProgress(),
        recommendationService.getNextRecommendedTopic(),
        progressService.getSubjectProgress(),
        curriculumService.getAllResources(4),
        roadmapService.getRoadmap()
      ]);

      const dashRes = dashSettled.status === 'fulfilled' ? dashSettled.value : null;
      const progressRes = progSettled.status === 'fulfilled' ? progSettled.value : null;
      const recTopicRes = recSettled.status === 'fulfilled' ? recSettled.value : null;
      const subjectsRes = subjSettled.status === 'fulfilled' ? subjSettled.value : null;
      const resourcesRes = resSettled.status === 'fulfilled' ? resSettled.value : null;
      const roadmapRes = roadSettled.status === 'fulfilled' ? roadSettled.value : null;

      // 1. Compile live metrics
      const compiledMetrics = {
        overall_completion_percentage: 
          progressRes?.overall_percentage ?? 
          dashRes?.metrics?.overall_completion_percentage ?? 
          0,
        topics_completed: 
          progressRes?.topics_completed ?? 
          dashRes?.metrics?.topics_completed ?? 
          0,
        total_topics: 
          progressRes?.total_topics ?? 
          dashRes?.metrics?.total_topics ?? 
          0,
        study_hours_total: 
          progressRes?.study_hours_total ?? 
          dashRes?.metrics?.study_hours_total ?? 
          0,
        current_streak_days: 
          progressRes?.current_streak_days ?? 
          dashRes?.metrics?.current_streak_days ?? 
          0,
        practice_accuracy: 
          dashRes?.metrics?.practice_accuracy ?? 
          0,
        pending_topics: 
          progressRes?.pending_topics ??
          dashRes?.metrics?.pending_topics ?? 
          0
      };
      setMetrics(compiledMetrics);

      // 2. Compile recommended topic for "Today's Focus"
      if (recTopicRes && recTopicRes.topic_name) {
        setRecommendedTopic({
          topic_id: recTopicRes.topic_id,
          topic_title: recTopicRes.topic_name,
          subject_name: recTopicRes.subject_name || 'Computer Science',
          estimated_time: `${recTopicRes.estimated_hours ? Math.round(recTopicRes.estimated_hours * 60) : 45} min estimated`,
          reason: recTopicRes.reason || 'High exam weightage core curriculum topic.',
          difficulty: 'High Yield',
          progress: 0,
        });
      } else if (dashRes?.recommended_next) {
        setRecommendedTopic({
          ...dashRes.recommended_next,
          estimated_time: dashRes.recommended_next.estimated_time || '45 min estimated'
        });
      }

      // 3. Compile subjects & weak areas
      if (Array.isArray(subjectsRes) && subjectsRes.length > 0) {
        setSubjectMastery(subjectsRes);
      } else if (Array.isArray(dashRes?.subject_mastery) && dashRes.subject_mastery.length > 0) {
        setSubjectMastery(dashRes.subject_mastery);
      }

      // 4. Compile roadmap progress
      if (roadmapRes && Array.isArray(roadmapRes.phases) && roadmapRes.phases.length > 0) {
        const activePhase = roadmapRes.phases[0];
        const activeTopic = activePhase.topics?.find(t => t.status === 'In Progress') || activePhase.topics?.[0];
        const doneCount = activePhase.topics?.filter(t => t.status === 'Completed').length || 0;
        const totCount = activePhase.topics?.length || 0;
        setRoadmapProgress({
          subject: activePhase.title || activePhase.name || 'Core Curriculum',
          topic: activeTopic?.title || activeTopic?.name || 'Syllabus Milestone',
          progress: totCount > 0 ? Math.round((doneCount / totCount) * 100) : 0,
          completedCount: doneCount,
          totalCount: totCount
        });
      }

      // 6. Real recent sessions
      if (Array.isArray(dashRes?.recent_sessions)) {
        setRecentSessions(dashRes.recent_sessions);
      }

      // 7. Compile recommended resources
      if (Array.isArray(resourcesRes) && resourcesRes.length > 0) {
        setRecommendedResources(
          resourcesRes.filter(r => r.is_active !== false).slice(0, 4).map(r => ({
            id: r.id,
            title: r.resource_name || r.title || 'Curriculum Resource',
            type: r.resource_type || r.type || 'PDF',
            duration: r.duration || '45 min',
            topic: r.subject_name || 'GATE CSE Prep',
            url: r.url || '#'
          }))
        );
      }

    } catch (err) {
      const msg = err.message || 'Unable to sync exam preparation dashboard.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedExam, student, addToast]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const studentName = student?.full_name || student?.fullName || 'Student';
  const rawExamTitle = selectedExam?.title || selectedExam?.name || student?.selected_exam || 'Target Exam';
  const examTitle = typeof rawExamTitle === 'string' && (rawExamTitle.includes('Name:') || rawExamTitle.includes('dtype:'))
    ? 'GATE CSE 2026'
    : rawExamTitle;
  const currentCategory = student?.preparation_category || prepCategory || 'INTERMEDIATE';

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error && !metrics.total_topics) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="p-8 text-center space-y-4 bg-[#0e1921]/90 border border-[#1d3a47] rounded-3xl max-w-lg mx-auto my-12 shadow-2xl"
      >
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#F2F0EF]">Dashboard Sync Error</h3>
          <p className="text-xs text-rose-300 mt-1">{error}</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={loadDashboardData}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#245F73] text-[#F2F0EF] hover:bg-[#2c748c] transition-all cursor-pointer shadow-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Loading</span>
        </motion.button>
      </motion.div>
    );
  }

  // Derive weak topics from live subject mastery data
  const weakTopicsList = subjectMastery.length > 0 
    ? subjectMastery.map((s, idx) => {
        const masteryVal = typeof s.progress === 'number' ? s.progress : (s.progress_percentage ?? 0);
        return {
          id: s.id || idx,
          name: s.name || s.subject_name || 'Subject',
          subject: s.name || s.subject_name || 'Curriculum',
          mastery: masteryVal,
          encouragingText: masteryVal >= 60 
            ? "Almost mastered" 
            : masteryVal >= 48 
            ? "You're getting there" 
            : "Needs more practice"
        };
      })
    : [];

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12 text-[#F2F0EF]"
    >
      {/* 1. Header: Greeting + Context */}
      <motion.section variants={sectionVariants}>
        <DashboardWelcome
          studentName={studentName}
          examTitle={examTitle}
          prepCategory={currentCategory}
          streakDays={metrics.current_streak_days}
        />
      </motion.section>

      {/* 2. PRIMARY ACTION / TODAY'S FOCUS */}
      <motion.section variants={sectionVariants}>
        <TodaysFocus
          recommendedTopic={recommendedTopic}
        />
      </motion.section>

      {/* 3. Preparation Snapshot (Compact 4-metric overview with visual bars) */}
      <motion.section variants={sectionVariants}>
        <PreparationSnapshot 
          metrics={metrics} 
          weakCount={weakTopicsList.filter(w => w.mastery < 60).length} 
        />
      </motion.section>

      {/* 4. Core Work Center: Roadmap Milestone + Weak Areas + Performance Trend */}
      <motion.section variants={sectionVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        <RoadmapContinuation
          subject={roadmapProgress.subject}
          topic={roadmapProgress.topic}
          progress={roadmapProgress.progress}
          completedCount={roadmapProgress.completedCount}
          totalCount={roadmapProgress.totalCount}
        />
        <WeakAreasCard weakTopics={weakTopicsList.slice(0, 3)} />
        <RecentPerformanceCard recentSessions={recentSessions} />
      </motion.section>

      {/* 8. Recommended Resources (Personalized 3-4 items) */}
      <motion.section variants={sectionVariants}>
        <RecommendedResources resources={recommendedResources} />
      </motion.section>
    </motion.div>
  );
}
