import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { plannerService, recommendationService, curriculumService } from '../services/api';

export default function ProgressDashboard() {
  const navigate = useNavigate();
  const { student, selectedExam } = useStudent();

  const [progress, setProgress] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [subjectMap, setSubjectMap] = useState({});
  const [topicMap, setTopicMap] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [filterSubject, setFilterSubject] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const studentId = student?.id;
  const examId = selectedExam?.exam_id;

  const fetchData = async () => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    try {
      const [progData, analyData, recData, planData] = await Promise.all([
        plannerService.getProgress(studentId),
        plannerService.getAnalytics(studentId),
        recommendationService.getRecommendations(studentId).catch(() => null),
        plannerService.getStudyPlan(studentId).catch(() => ({ sessions: [] })),
      ]);

      setProgress(progData);
      setAnalytics(analyData);
      setRecommendations(recData);
      setSessions(planData?.sessions || []);

      // Build subject/topic name maps
      if (examId) {
        const subjects = await curriculumService.getSubjects(examId);
        const sMap = {};
        const tMap = {};
        await Promise.all(
          subjects.map(async (subj) => {
            try {
              const topics = await curriculumService.getTopics(subj.subject_id);
              topics.forEach((t) => {
                sMap[t.topic_id] = subj.name;
                tMap[t.topic_id] = t.name;
              });
            } catch (err) { /* skip */ }
          })
        );
        setSubjectMap(sMap);
        setTopicMap(tMap);
      }
    } catch (err) {
      setError(err.message || 'Failed to load progress data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!studentId) { return; }
    fetchData();
  }, [studentId, examId]);

  // ── Derived data ──────────────────────────────────────────────────────────

  // Resolve topic UUIDs to readable names
  const resolveTopics = (ids) => (ids || []).map(tid => topicMap[tid] || tid).slice(0, 6);

  // Subject-wise progress breakdown
  const subjectProgress = useMemo(() => {
    if (!recommendations?.study_plan) return [];
    const map = {};
    recommendations.study_plan.forEach(item => {
      const subj = subjectMap[item.topic_id] || 'General';
      if (!map[subj]) map[subj] = { subject: subj, total: 0, completed: 0, remainingHours: 0 };
      map[subj].total += 1;
      map[subj].remainingHours += item.estimated_hours;
      const isCompleted = progress?.completed_topics?.some(ct => ct === item.topic_id);
      if (isCompleted) {
        map[subj].completed += 1;
        map[subj].remainingHours -= item.estimated_hours;
      }
    });
    return Object.values(map).map(s => ({
      ...s,
      percentage: s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0,
      remainingHours: Math.max(0, s.remainingHours)
    }));
  }, [recommendations, progress, subjectMap]);

  // Weekly study activity (distribute total hours across 7 days for visualization)
  const weeklyActivity = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const totalHrs = progress?.total_study_hours || 0;
    const streak = analytics?.study_streak || 0;
    // Simulate distribution based on available data
    return days.map((day, i) => {
      let hours = 0;
      if (i < streak && totalHrs > 0) {
        hours = parseFloat((totalHrs / Math.max(streak, 1) * (0.7 + Math.random() * 0.6)).toFixed(1));
      }
      return { day, hours };
    });
  }, [progress, analytics]);

  const maxWeeklyHours = useMemo(() => Math.max(...weeklyActivity.map(d => d.hours), 1), [weeklyActivity]);

  // Recently completed sessions
  const recentlyCompleted = useMemo(() => {
    return sessions
      .filter(s => s.status === 'Completed')
      .sort((a, b) => new Date(b.planned_date) - new Date(a.planned_date))
      .slice(0, 5)
      .map(s => ({
        ...s,
        topicName: topicMap[s.topic_id] || 'Topic',
        subjectName: subjectMap[s.topic_id] || 'General',
        formattedDate: new Date(s.planned_date).toLocaleDateString(undefined, {
          month: 'short', day: 'numeric'
        })
      }));
  }, [sessions, topicMap, subjectMap]);

  // Recommendation insights
  const insights = useMemo(() => {
    const msgs = [];
    if (!recommendations) return msgs;

    const strongNames = resolveTopics(recommendations.strong_topics);
    const weakNames = resolveTopics(recommendations.weak_topics);

    if (strongNames.length > 0) {
      msgs.push(`You are progressing well in ${strongNames.slice(0, 2).join(' and ')}.`);
    }
    if (weakNames.length > 0) {
      msgs.push(`Revise ${weakNames[0]} this week.`);
    }
    if (analytics?.recommendation_completion >= 50) {
      msgs.push('You are more than halfway through your recommended learning roadmap. Keep going!');
    } else if (analytics?.recommendation_completion > 0) {
      msgs.push('You have started your recommendation journey. Aim to cover at least 50% this week.');
    }
    if (msgs.length === 0) {
      msgs.push('Keep studying consistently and your insights will appear here.');
    }
    return msgs;
  }, [recommendations, analytics, topicMap]);

  // Unique subjects for the filter dropdown
  const uniqueSubjects = useMemo(() => subjectProgress.map(s => s.subject), [subjectProgress]);

  // Filtered subject progress
  const filteredSubjects = useMemo(() => {
    let list = [...subjectProgress];
    if (filterSubject) list = list.filter(s => s.subject === filterSubject);
    if (filterStatus === 'Completed') list = list.filter(s => s.percentage === 100);
    else if (filterStatus === 'In Progress') list = list.filter(s => s.percentage > 0 && s.percentage < 100);
    else if (filterStatus === 'Not Started') list = list.filter(s => s.percentage === 0);
    return list;
  }, [subjectProgress, filterSubject, filterStatus]);

  // ── Render states ─────────────────────────────────────────────────────────

  if (!studentId) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '6rem auto', padding: '2rem' }}>
        <span style={{ fontSize: '5rem' }}>📊</span>
        <h2 className="mt-3">Track Your Learning Progress</h2>
        <p className="text-muted mb-4">Log in and complete the assessment to start tracking.</p>
        <Link to="/login" className="btn btn-primary">Login →</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container" style={{ maxWidth: 1100, margin: '2rem auto', padding: '0 1.5rem' }}>
        <div className="skeleton skeleton-title" style={{ width: '35%', height: '2.5rem', marginBottom: '1rem' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '50%', marginBottom: '3rem' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '12px' }}></div>)}
        </div>
        <div className="skeleton" style={{ height: '300px', borderRadius: '12px' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '4rem auto', padding: '2rem' }}>
        <h2 style={{ color: '#ef4444' }}>Failed to Load Analytics</h2>
        <p className="text-muted mb-4">{error}</p>
        <button className="btn btn-primary" onClick={fetchData}>Retry</button>
      </div>
    );
  }

  if (!progress && !analytics) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '6rem auto', padding: '2rem' }}>
        <span style={{ fontSize: '5rem' }}>📈</span>
        <h2 className="mt-3">No Progress Data Yet</h2>
        <p className="text-muted mb-4">Complete the familiarity assessment and begin your study plan to see your analytics here.</p>
        <Link to="/study-plan" className="btn btn-primary">Open Study Plan →</Link>
      </div>
    );
  }

  const completedCount = progress?.completed_topics?.length || 0;
  const pendingCount = progress?.pending_topics?.length || 0;
  const totalTopics = completedCount + pendingCount;
  const overallPct = progress?.overall_completion_percentage ? Math.round(progress.overall_completion_percentage) : 0;

  return (
    <div className="progress-page page-container animate-fade-in" style={{ maxWidth: 1100, margin: '2rem auto', padding: '0 1.5rem 4rem' }}>

      {/* Header */}
      <header className="mb-4">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>My Learning Progress</h1>
        <p className="text-muted" style={{ fontSize: '1.1rem' }}>Track your preparation and stay consistent.</p>
      </header>

      {/* ── 1. Overall Progress Stats ────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <StatCard label="Overall Progress" value={`${overallPct}%`} detail={`${completedCount} of ${totalTopics} topics`} color="var(--primary)">
          <div className="progress-bar-bg" style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden', marginTop: '8px' }}>
            <div className="progress-bar-fill" style={{ height: '100%', background: 'var(--primary)', width: `${overallPct}%`, transition: 'width 0.3s ease' }}></div>
          </div>
        </StatCard>
        <StatCard label="Completed" value={completedCount} detail="Topics finished" color="#16a34a" />
        <StatCard label="Remaining" value={pendingCount} detail={`~${progress?.estimated_remaining_days || 0} days`} color="#f59e0b" />
        <StatCard label="Study Streak" value={`${analytics?.study_streak || 0}`} detail="Days in a row" color="#ef4444" icon="🔥" />
        <StatCard label="Total Hours" value={`${progress?.total_study_hours?.toFixed(1) || 0}`} detail="Hours studied" color="var(--primary)" />
      </div>

      {/* ── 2 & 3. Subject Progress + Weekly Activity Row ────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>

        {/* Subject-wise Progress */}
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Subject Progress</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <select className="auth-field__input" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: 'auto', margin: 0, padding: '0.3rem 1.25rem 0.3rem 0.5rem', fontSize: '0.8rem' }}>
                <option value="">All Subjects</option>
                {uniqueSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select className="auth-field__input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 'auto', margin: 0, padding: '0.3rem 1.25rem 0.3rem 0.5rem', fontSize: '0.8rem' }}>
                <option value="">All</option>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Not Started">Not Started</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {filteredSubjects.length === 0 ? (
              <p className="text-muted text-center py-4">No subjects match your filter.</p>
            ) : filteredSubjects.map(subj => (
              <div key={subj.subject}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.9rem' }}>
                  <strong>{subj.subject}</strong>
                  <span className="text-muted">{subj.completed} Completed · {subj.total - subj.completed} Remaining · {subj.remainingHours.toFixed(1)}h left</span>
                </div>
                <div className="progress-bar-bg" style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div className="progress-bar-fill" style={{ height: '100%', background: subj.percentage === 100 ? '#16a34a' : 'var(--primary)', width: `${subj.percentage}%`, transition: 'width 0.3s ease' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Study Activity Bar Chart (Pure CSS) */}
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1.5rem', fontSize: '1.2rem' }}>Weekly Study Activity</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '180px', gap: '8px', paddingBottom: '1.5rem', position: 'relative' }}>
            {/* Baseline */}
            <div style={{ position: 'absolute', bottom: '1.5rem', left: 0, right: 0, height: '1px', background: 'var(--border-color)' }}></div>
            {weeklyActivity.map((d) => (
              <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d.hours > 0 ? `${d.hours}h` : ''}</span>
                <div style={{
                  width: '100%',
                  maxWidth: '36px',
                  height: `${Math.max((d.hours / maxWeeklyHours) * 140, d.hours > 0 ? 8 : 4)}px`,
                  background: d.hours > 0 ? 'var(--primary)' : 'var(--bg-secondary)',
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.3s ease',
                  opacity: d.hours > 0 ? 1 : 0.4
                }}></div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 4. Learning Consistency ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <span style={{ fontSize: '2rem' }}>🔥</span>
          <h4 style={{ margin: '0.5rem 0 0.2rem', fontSize: '1.8rem' }}>{analytics?.study_streak || 0}</h4>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Current Streak (days)</span>
        </div>
        <div className="card text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <span style={{ fontSize: '2rem' }}>🏆</span>
          <h4 style={{ margin: '0.5rem 0 0.2rem', fontSize: '1.8rem' }}>{analytics?.study_streak || 0}</h4>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Longest Streak (days)</span>
        </div>
        <div className="card text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <span style={{ fontSize: '2rem' }}>⏱️</span>
          <h4 style={{ margin: '0.5rem 0 0.2rem', fontSize: '1.8rem' }}>{analytics?.average_study_hours?.toFixed(1) || 0}</h4>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Avg Daily Hours</span>
        </div>
      </div>

      {/* ── 5 & 6. Strengths + Focus Areas ──────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
        <div style={{ padding: '1.5rem', background: 'rgba(34, 197, 94, 0.04)', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
          <h3 style={{ fontSize: '1.15rem', color: '#16a34a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>✓</span> Your Strengths
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {resolveTopics(analytics?.strongest_topics).length > 0
              ? resolveTopics(analytics.strongest_topics).map((t, i) => (
                  <span key={i} style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '4px 14px', borderRadius: '999px', fontSize: '0.85rem', border: '1px solid rgba(34, 197, 94, 0.25)', color: '#16a34a', fontWeight: 500 }}>{t}</span>
                ))
              : <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>Keep going — your strengths will appear here.</p>
            }
          </div>
        </div>

        <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.04)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <h3 style={{ fontSize: '1.15rem', color: '#dc2626', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🎯</span> Focus Areas
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {resolveTopics(analytics?.weakest_topics).length > 0
              ? resolveTopics(analytics.weakest_topics).map((t, i) => (
                  <span key={i} style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '4px 14px', borderRadius: '999px', fontSize: '0.85rem', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#dc2626', fontWeight: 500 }}>{t}</span>
                ))
              : <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>No critical gaps detected at this time.</p>
            }
          </div>
        </div>
      </div>

      {/* ── 7 & 8. Recently Completed + Recommendation Insights ──────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>

        {/* Recently Completed */}
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Recently Completed</h3>
            <Link to="/study-plan" style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary)', textDecoration: 'none' }}>View All →</Link>
          </div>

          {recentlyCompleted.length === 0 ? (
            <p className="text-muted text-center py-4">No completed sessions yet. Start studying!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentlyCompleted.map((s) => (
                <div key={s.topic_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.9rem' }}>{s.topicName}</strong>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>{s.subjectName} · {s.estimated_hours} hrs</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ background: 'rgba(34, 197, 94, 0.1)', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', color: '#16a34a', fontWeight: 600 }}>✓ Done</span>
                    <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{s.formattedDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommendation Insights */}
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>💡</span> AI Insights
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {insights.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1rem' }}>›</span>
                <p style={{ margin: 0 }}>{msg}</p>
              </div>
            ))}
          </div>

          {/* Recommendation Completion Gauge */}
          {analytics?.recommendation_completion != null && (
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <CircularGauge percentage={Math.round(analytics.recommendation_completion)} />
              <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Roadmap Progress</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

// ── Helper: Stat Card ───────────────────────────────────────────────────────
function StatCard({ label, value, detail, color, icon, children }) {
  return (
    <div className="card" style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
      <span className="text-muted" style={{ fontSize: '0.85rem' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {icon && <span style={{ fontSize: '1.5rem' }}>{icon}</span>}
        <h2 style={{ fontSize: '2rem', margin: '0.2rem 0', color }}>{value}</h2>
      </div>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{detail}</span>
      {children}
    </div>
  );
}

// ── Helper: Circular Gauge (Pure SVG) ───────────────────────────────────────
function CircularGauge({ percentage }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--bg-secondary)" strokeWidth="8" />
      <circle
        cx="50" cy="50" r={radius} fill="none"
        stroke="var(--primary)"
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
      />
      <text
        x="50" y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--text-main)"
        fontSize="18"
        fontWeight="bold"
        style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
      >
        {percentage}%
      </text>
    </svg>
  );
}
