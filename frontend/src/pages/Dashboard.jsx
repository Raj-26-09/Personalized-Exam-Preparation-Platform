import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { dashboardService } from '../services/api';
import { 
  Sparkles, 
  TrendingUp, 
  BookOpen, 
  Clock, 
  CheckCircle2, 
  Flame, 
  Target, 
  ArrowRight, 
  Pencil, 
  CalendarDays,
  Award,
  Layers,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';

export default function Dashboard() {
  const navigate = useNavigate();
  const { student, prepCategory } = useStudent();
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      try {
        const res = await dashboardService.getDashboard();
        if (res) setDashData(res);
      } catch (err) {
        console.warn("Using fallback dashboard data:", err.message);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const metrics = dashData?.metrics || {
    overall_completion_percentage: 68,
    topics_completed: 24,
    study_hours_total: 42,
    current_streak_days: 7,
    practice_questions_solved: 186,
    pending_topics: 18
  };

  const primaryRec = dashData?.recommended_next || {
    topic_id: "top_os_01",
    topic_title: "Process Scheduling & CPU Management",
    subject_name: "Operating Systems",
    estimated_time: "90 mins",
    reason: "High GATE mark frequency. Master Gantt chart numerical calculations to secure +4 score advantage.",
    prerequisite_text: "Prerequisites Met: Basic OS Concepts",
    difficulty: "Medium"
  };

  const todaysPlan = dashData?.todays_plan || [
    { id: "t1", title: "DBMS: Normalization & BCNF", time_slot: "09:00 AM", duration_minutes: 60, priority: "HIGH", completed: true },
    { id: "t2", title: "OS: CPU Scheduling Gantt Charts", time_slot: "11:30 AM", duration_minutes: 90, priority: "HIGH", completed: false },
    { id: "t3", title: "Algorithms: Graph Dijkstra Practice", time_slot: "05:00 PM", duration_minutes: 60, priority: "MEDIUM", completed: false }
  ];

  const subjectMastery = dashData?.subject_mastery || [
    { name: "DBMS", progress: 83 },
    { name: "Programming & Data Structures", progress: 74 },
    { name: "Operating Systems", progress: 58 },
    { name: "Computer Networks", progress: 46 }
  ];

  const stats = [
    { label: 'Overall Completion', val: `${metrics.overall_completion_percentage}%`, sub: `${metrics.topics_completed} Topics`, icon: TrendingUp, color: 'blue' },
    { label: 'Topics Completed', val: `${metrics.topics_completed}`, sub: `${metrics.pending_topics} Pending`, icon: CheckCircle2, color: 'green' },
    { label: 'Total Study Hours', val: `${metrics.study_hours_total}h`, sub: 'Target: 120h', icon: Clock, color: 'indigo' },
    { label: 'Current Streak', val: `${metrics.current_streak_days} Days`, sub: 'Active Momentum', icon: Flame, color: 'amber' },
    { label: 'Practice Questions', val: `${metrics.practice_questions_solved}`, sub: '78% Accuracy', icon: Pencil, color: 'purple' },
    { label: 'Pending Topics', val: `${metrics.pending_topics}`, sub: 'Phase 3 & 4', icon: Target, color: 'rose' }
  ];

  const studentName = student?.full_name || student?.fullName || dashData?.student_name || "Alex";

  return (
    <div className="space-y-8 pb-8">
      {/* Top Greeting Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="blue" size="sm">{student?.selected_exam || "GATE CSE 2026"}</Badge>
            <Badge variant="amber" size="sm">{prepCategory}</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Good morning, {studentName.split(' ')[0]} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Here's your personalized preparation overview. Focus on your weak high-yield topics today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            icon={Sparkles}
            onClick={() => navigate('/assessment')}
          >
            Start Diagnostic Test
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <>
          {/* Key Metrics Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.map((st, idx) => {
              const Icon = st.icon;
              return (
                <Card key={idx} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">{st.label}</span>
                    <Icon className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white">{st.val}</p>
                  <span className="text-[10px] text-slate-400 font-medium block">{st.sub}</span>
                </Card>
              );
            })}
          </div>

          {/* Main Content Grid: Recommended Next Topic Card & Today's Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Primary Recommended Card */}
            <Card className="lg:col-span-7 p-6 sm:p-8 space-y-6 bg-gradient-to-br from-white to-blue-50/30 dark:from-slate-900 dark:to-blue-950/20 border-blue-200 dark:border-blue-900 shadow-md">
              <div className="flex items-center justify-between">
                <Badge variant="blue" icon={Sparkles}>PRIMARY RECOMMENDED FOCUS</Badge>
                <span className="text-xs font-semibold text-slate-400">Est. {primaryRec.estimated_time || "90 mins"}</span>
              </div>

              <div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">{primaryRec.subject_name}</span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {primaryRec.topic_title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {primaryRec.reason}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200/60 dark:border-slate-800">
                <span className="text-xs text-emerald-600 font-semibold">{primaryRec.prerequisite_text}</span>
                <Button
                  variant="primary"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => navigate(`/recommendations`)}
                >
                  Start Topic Module
                </Button>
              </div>
            </Card>

            {/* Today's Schedule */}
            <Card className="lg:col-span-5 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-500" /> Today's Scheduled Plan
                </h3>
                <Button variant="ghost" size="sm" onClick={() => navigate('/planner')}>
                  Full Plan
                </Button>
              </div>

              <div className="space-y-3">
                {todaysPlan.map((task) => (
                  <div key={task.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                    <div>
                      <h4 className={`font-bold ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {task.title}
                      </h4>
                      <span className="text-slate-400 text-[10px]">{task.time_slot} ({task.duration_minutes} mins)</span>
                    </div>
                    <Badge variant={task.completed ? 'green' : 'amber'} size="sm">
                      {task.completed ? 'Done' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Subject Mastery Progress Bars */}
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Core Subject Completion</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjectMastery.map((sub, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-800 dark:text-slate-200">{sub.name}</span>
                    <span className="text-blue-600 dark:text-blue-400 font-bold">{sub.progress}%</span>
                  </div>
                  <ProgressBar percentage={sub.progress} height={6} />
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
