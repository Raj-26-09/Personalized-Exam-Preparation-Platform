import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api';
import { 
  Users, 
  UserPlus, 
  UserCheck, 
  CheckCircle2, 
  Sparkles, 
  Library, 
  TrendingUp, 
  Activity, 
  ArrowUpRight, 
  ShieldCheck, 
  Database, 
  Server, 
  RefreshCw, 
  ChevronRight,
  BookOpen,
  Calendar
} from 'lucide-react';
import { LineChart, DonutChart } from '../../components/ui/Charts';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeGrowthRange, setActiveGrowthRange] = useState('6M');
  const [categoryView, setCategoryView] = useState('learners'); // 'learners' or 'runs'

  const fetchDashboardData = async (range = activeGrowthRange) => {
    const valid = ['7D', '30D', '3M', '6M', '1Y'];
    const safeRange = typeof range === 'string' && valid.includes(range) ? range : activeGrowthRange;
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getDashboard(safeRange);
      setData(res);
    } catch (err) {
      console.error("Failed to load admin dashboard data:", err);
      const errMsg = typeof err === 'string' 
        ? err 
        : (err?.message && err.message !== '[object Object]' ? err.message : 'Unable to load administrative overview.');
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(activeGrowthRange);
  }, [activeGrowthRange]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#3892ad]"></div>
        <p className="text-xs text-[#869ab8] font-medium">Aggregating platform telemetry and student metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    const isAuthError = typeof error === 'string' && (
      error.toLowerCase().includes('forbidden') || 
      error.toLowerCase().includes('admin access') || 
      error.toLowerCase().includes('not authenticated') ||
      error.toLowerCase().includes('credentials')
    );

    return (
      <div className="p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47] text-center max-w-lg mx-auto my-12 space-y-4 shadow-xl">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <Activity className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#F2F0EF]">Unable to Load Admin Dashboard</h3>
        <p className="text-xs text-[#869ab8] leading-relaxed">
          {error && typeof error === 'string' && error !== '[object Object]'
            ? error
            : "Please verify your database connection or administrative privileges."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => fetchDashboardData(activeGrowthRange)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#245F73] hover:bg-[#2c748c] text-[#F2F0EF] text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
          {isAuthError && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#080d12] hover:bg-[#142936] text-[#64c4e3] text-xs font-bold rounded-xl border border-[#1d3a47] transition-all"
            >
              <span>Login as Admin</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const { kpi, student_growth, category_distribution, top_subjects, recent_students, recent_activity, health } = data;

  // Format relative timestamp
  const getRelativeTime = (isoString) => {
    if (!isoString) return 'Recently';
    const date = new Date(isoString);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const growthChartData = (student_growth || []).map(g => ({
    label: g.period || g.month || g.label,
    month: g.period || g.month || g.label,
    period: g.period || g.month || g.label,
    value: Number(g.students ?? g.value ?? 0),
    progress: Number(g.students ?? g.value ?? 0),
    students: Number(g.students ?? g.value ?? 0)
  }));

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* 1. Welcome & Telemetry Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1d3a47]/60">
        <div>
          <h2 className="text-2xl font-extrabold text-[#F2F0EF] tracking-tight">Platform Overview</h2>
          <p className="text-xs text-[#869ab8] mt-0.5">Real-time health telemetry, enrollment analytics, and learning distribution.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchDashboardData(activeGrowthRange)}
            className="flex items-center gap-2 px-3 py-2 bg-[#0e1921] hover:bg-[#142936] text-[#BBBDBC] hover:text-[#F2F0EF] text-xs font-semibold rounded-xl border border-[#1d3a47] transition-all cursor-pointer"
            title="Refresh statistics"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Link
            to="/admin/students"
            className="flex items-center gap-2 px-4 py-2 bg-[#245F73] hover:bg-[#2c748c] text-[#F2F0EF] text-xs font-bold rounded-xl border border-[#3892ad]/40 transition-all shadow-md shadow-[#245F73]/25"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Students</span>
          </Link>
        </div>
      </div>

      {/* 2. Top-Level KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Students */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#869ab8] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Students</span>
            <Users className="w-4 h-4 text-[#64c4e3]" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#F2F0EF] tracking-tight">
              {kpi.total_students.toLocaleString()}
            </div>
            <p className="text-[10px] text-emerald-400 font-semibold mt-0.5 flex items-center gap-1">
              Registered learners
            </p>
          </div>
        </div>

        {/* New Students this month */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#869ab8] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">New This Month</span>
            <UserPlus className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#F2F0EF] tracking-tight">
              +{kpi.new_students_this_month}
            </div>
            <p className="text-[10px] text-[#869ab8] mt-0.5">
              Current billing cycle
            </p>
          </div>
        </div>

        {/* Active Students (7D / 30D) */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#869ab8] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active (7D)</span>
            <UserCheck className="w-4 h-4 text-[#3892ad]" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#F2F0EF] tracking-tight">
              {kpi.active_students_7d}
            </div>
            <p className="text-[10px] text-[#869ab8] mt-0.5">
              {kpi.active_students_30d} active past 30 days
            </p>
          </div>
        </div>

        {/* Completed Onboarding */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#869ab8] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Onboarding</span>
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#F2F0EF] tracking-tight">
              {kpi.completed_onboarding}
            </div>
            <p className="text-[10px] text-[#869ab8] mt-0.5">
              Diagnostic completed
            </p>
          </div>
        </div>

        {/* Recommendations Generated */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#869ab8] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Study Plans</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#F2F0EF] tracking-tight">
              {kpi.recommendations_generated}
            </div>
            <p className="text-[10px] text-[#869ab8] mt-0.5">
              Curated study sessions
            </p>
          </div>
        </div>

        {/* Resources Available */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-[#869ab8] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Resources</span>
            <Library className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#F2F0EF] tracking-tight">
              {kpi.resources_available}
            </div>
            <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">
              Active learning assets
            </p>
          </div>
        </div>
      </div>

      {/* 3. Charts Row: Student Growth + Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Growth Chart (2 cols) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#64c4e3]" />
                <span>Student Growth Over Time</span>
              </h3>
              <p className="text-[11px] text-[#869ab8] mt-0.5">Cumulative student registrations</p>
            </div>
            <div className="flex items-center gap-1 bg-[#080d12] p-1 rounded-xl border border-[#1d3a47]">
              {['7D', '30D', '3M', '6M', '1Y'].map(range => (
                <button
                  key={range}
                  onClick={() => setActiveGrowthRange(range)}
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
                    activeGrowthRange === range
                      ? 'bg-[#245F73] text-[#F2F0EF] shadow-sm'
                      : 'text-[#869ab8] hover:text-[#F2F0EF]'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <div className="py-2">
            {growthChartData.length > 0 ? (
              <LineChart data={growthChartData} height={210} isCount={true} unit="Students" />
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-[#869ab8]">
                No historical growth records found.
              </div>
            )}
          </div>
        </div>

        {/* Student Category Distribution (1 col) */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Category Distribution</span>
              </h3>
              <div className="flex items-center bg-[#080d12] p-0.5 rounded-lg border border-[#1d3a47]">
                <button
                  onClick={() => setCategoryView('learners')}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${
                    categoryView === 'learners' 
                      ? 'bg-[#245F73] text-[#F2F0EF] shadow-sm' 
                      : 'text-[#869ab8] hover:text-[#F2F0EF]'
                  }`}
                  title="Breakdown of unique student current levels"
                >
                  Learners
                </button>
                <button
                  onClick={() => setCategoryView('runs')}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition-all ${
                    categoryView === 'runs' 
                      ? 'bg-[#245F73] text-[#F2F0EF] shadow-sm' 
                      : 'text-[#869ab8] hover:text-[#F2F0EF]'
                  }`}
                  title="Breakdown of all 51 completed diagnostic attempts"
                >
                  Attempts
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[#869ab8] mb-3">
              {categoryView === 'learners'
                ? 'Current predicted level per student'
                : 'All diagnostic test evaluation attempts'}
            </p>
          </div>

          <div className="py-1 flex justify-center">
            {((categoryView === 'learners' ? category_distribution : (data.assessment_runs_distribution || category_distribution))?.length > 0) ? (
              <DonutChart 
                data={categoryView === 'learners' ? category_distribution : (data.assessment_runs_distribution || category_distribution)} 
                size={145} 
                centerLabel={categoryView === 'learners' ? 'Assessed' : 'Attempts'}
                centerValue={categoryView === 'learners' ? (data.total_assessed_students ?? 0) : (data.total_assessment_runs ?? 0)}
              />
            ) : (
              <div className="h-40 flex items-center justify-center text-xs text-[#869ab8]">
                No diagnostic categories predicted yet.
              </div>
            )}
          </div>

          {/* Detailed Pill Breakdown */}
          <div className="space-y-2 pt-2 border-t border-[#1d3a47]/70 mt-1">
            <div className="grid grid-cols-3 gap-2">
              {(categoryView === 'learners' ? category_distribution : (data.assessment_runs_distribution || category_distribution)).map(cat => (
                <div key={cat.label} className="text-center p-2 rounded-xl bg-[#080d12]/70 border border-[#1d3a47]/70">
                  <span className="text-[10px] text-[#869ab8] font-bold uppercase block truncate">{cat.label}</span>
                  <span className="text-sm font-extrabold text-[#F2F0EF]">{cat.count}</span>
                  <span className="text-[9px] text-[#64c4e3] block">({cat.percentage}%)</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-center text-[#869ab8] font-medium">
              {categoryView === 'learners' 
                ? `${data.total_assessed_students ?? 0} of ${kpi.total_students} learners assessed • ${Math.max(0, kpi.total_students - (data.total_assessed_students ?? 0))} pending`
                : `${data.total_assessment_runs ?? 0} cumulative test evaluations completed`}
            </p>
          </div>
        </div>
      </div>

      {/* 4. Subject Interest + Platform Health Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Selected Subjects (2 cols) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#64c4e3]" />
                <span>Subject & Topic Interest</span>
              </h3>
              <p className="text-[11px] text-[#869ab8] mt-0.5">Most selected subjects by enrolled students</p>
            </div>
            <Link
              to="/admin/content"
              className="text-xs text-[#64c4e3] hover:underline font-semibold flex items-center gap-1"
            >
              <span>View Curriculum</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {top_subjects && top_subjects.length > 0 ? (
              top_subjects.map((s, idx) => {
                const maxVal = top_subjects[0].count || 1;
                const pct = Math.round((s.count / maxVal) * 100);
                return (
                  <div key={s.subject} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-[#F2F0EF]">
                        {idx + 1}. {s.subject}
                      </span>
                      <span className="text-[#869ab8] font-mono text-[11px]">
                        {s.count} study sessions • {s.enrolled_students ?? 0} learners
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#080d12] overflow-hidden border border-[#1d3a47]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#245F73] to-[#3892ad] transition-all duration-500"
                        style={{ width: `${Math.max(10, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#869ab8] text-center py-6">No study sessions recorded yet.</p>
            )}
          </div>
        </div>

        {/* Platform Health Telemetry (1 col) */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Platform Health & Status</span>
            </h3>
            <p className="text-[11px] text-[#869ab8] mb-4">Direct telemetry from live services</p>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#080d12]/70 border border-[#1d3a47] text-xs">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-[#64c4e3]" /> API Status
                </span>
                <span className="font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  {health.api_status}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#080d12]/70 border border-[#1d3a47] text-xs">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-[#64c4e3]" /> PostgreSQL
                </span>
                <span className="font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  {health.database}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#080d12]/70 border border-[#1d3a47] text-xs">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <Library className="w-3.5 h-3.5 text-cyan-400" /> Resources
                </span>
                <span className="font-mono font-bold text-[#F2F0EF]">
                  {health.resources_available} Active
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#080d12]/70 border border-[#1d3a47] text-xs">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Curriculum
                </span>
                <span className="font-mono font-bold text-[#F2F0EF]">
                  {health.curriculum_topics} Topics ({health.total_subjects} Subjects)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1d3a47]/70 mt-3 text-center">
            <span className="text-[10px] text-[#869ab8] flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              All microservices operational
            </span>
          </div>
        </div>
      </div>

      {/* 5. Bottom Row: Recent Registered Students & Recent Platform Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Registered Students */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#64c4e3]" />
                <span>Recently Registered Students</span>
              </h3>
              <p className="text-[11px] text-[#869ab8] mt-0.5">New student accounts on platform</p>
            </div>
            <Link
              to="/admin/students"
              className="text-xs text-[#64c4e3] hover:underline font-semibold flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {recent_students && recent_students.length > 0 ? (
              recent_students.map(s => (
                <div
                  key={s.id}
                  onClick={() => navigate(`/admin/students/${s.id}`)}
                  className="p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47] hover:border-[#3892ad]/50 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-bold flex items-center justify-center text-xs border border-[#3892ad]/40 shrink-0">
                      {s.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#F2F0EF] truncate group-hover:text-[#64c4e3] transition-colors">
                        {s.full_name}
                      </p>
                      <p className="text-[10px] text-[#869ab8] truncate">{s.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] bg-[#14232e] text-[#64c4e3] px-2 py-0.5 rounded-md font-semibold border border-[#1d3a47]">
                      {s.category}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#869ab8] group-hover:text-[#F2F0EF] transition-colors" />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#869ab8] text-center py-6">No students registered yet.</p>
            )}
          </div>
        </div>

        {/* Recent Platform Activity */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Recent Platform Activity</span>
              </h3>
              <p className="text-[11px] text-[#869ab8] mt-0.5">Real-time learning events and assessments</p>
            </div>
            <Link
              to="/admin/activity"
              className="text-xs text-[#64c4e3] hover:underline font-semibold flex items-center gap-1"
            >
              <span>View Audit Logs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {recent_activity && recent_activity.length > 0 ? (
              recent_activity.map(act => (
                <div
                  key={act.id}
                  className="p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47] flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-[#F2F0EF] truncate">
                      {act.student_name}: <span className="font-normal text-[#BBBDBC]">{act.activity}</span>
                    </p>
                    <p className="text-[10px] text-[#869ab8]">{act.student_email}</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#869ab8] shrink-0">
                    {getRelativeTime(act.timestamp)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#869ab8] text-center py-6">No recent events recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
