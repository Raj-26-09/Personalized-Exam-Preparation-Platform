import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { studentService, plannerService, recommendationService, curriculumService } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const { student, selectedExam } = useStudent();

  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [progress, setProgress] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [subjectMap, setSubjectMap] = useState({});
  const [topicMap, setTopicMap] = useState({});
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const studentId = student?.id;
  const examId = selectedExam?.exam_id;

  const fetchData = async () => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch core datasets in parallel
      const [profData, recData, planData, progData, analyData] = await Promise.all([
        studentService.getProfile(studentId),
        recommendationService.getRecommendations(studentId).catch(() => null), // fail silently if not set up
        plannerService.getStudyPlan(studentId).catch(() => ({ sessions: [] })),
        plannerService.getProgress(studentId).catch(() => null),
        plannerService.getAnalytics(studentId).catch(() => null),
      ]);

      setProfile(profData);
      setRecommendations(recData);
      setSessions(planData?.sessions || []);
      setProgress(progData);
      setAnalytics(analyData);

      // Fetch Subject Names to Map
      if (examId) {
        const subjects = await curriculumService.getSubjects(examId);
        const subMap = {};
        const topMap = {};
        await Promise.all(
          subjects.map(async (subj) => {
            try {
              const topics = await curriculumService.getTopics(subj.subject_id);
              topics.forEach((t) => {
                subMap[t.topic_id] = subj.name;
                topMap[t.topic_id] = t.name;
              });
            } catch (err) {
              console.error(err);
            }
          })
        );
        setSubjectMap(subMap);
        setTopicMap(topMap);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!studentId) {
      return;
    }
    fetchData();
  }, [studentId, examId]);

  // Derived: Lookup Topic Names for analytics (UUID arrays)
  const resolvedWeakest = useMemo(() => {
    if (!analytics?.weakest_topics) return [];
    return analytics.weakest_topics.map(tid => topicMap[tid] || 'General Topic').slice(0, 4);
  }, [analytics, topicMap]);

  const resolvedStrongest = useMemo(() => {
    if (!analytics?.strongest_topics) return [];
    return analytics.strongest_topics.map(tid => topicMap[tid] || 'General Topic').slice(0, 4);
  }, [analytics, topicMap]);

  // Derived: AI Insights based on analytics
  const aiInsights = useMemo(() => {
    const insights = [];
    if (resolvedStrongest.length > 0) {
      insights.push(`You have a strong understanding of ${resolvedStrongest[0]}.`);
    }
    if (resolvedWeakest.length > 0) {
      insights.push(`Focus on ${resolvedWeakest[0]} this week.`);
    }
    if (insights.length === 0) {
      insights.push("Keep practicing to generate personalized insights.");
    }
    return insights;
  }, [resolvedStrongest, resolvedWeakest]);

  // Priority mapping from recommendations
  const priorityMap = useMemo(() => {
    const pMap = {};
    if (recommendations?.study_plan) {
      recommendations.study_plan.forEach(item => {
        let text = 'Low';
        let badgeClass = 'badge-low';
        if (item.priority >= 0.7) { text = 'High'; badgeClass = 'badge-high'; }
        else if (item.priority >= 0.4) { text = 'Medium'; badgeClass = 'badge-medium'; }
        pMap[item.topic_id] = { text, badgeClass };
      });
    }
    return pMap;
  }, [recommendations]);

  // Derived: Current ongoing / next study session
  const nextSession = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => new Date(a.planned_date) - new Date(b.planned_date));
    return sorted.find(s => s.status === 'Pending' || s.status === 'In Progress');
  }, [sessions]);

  // Derived: Upcoming study sessions (next 5 sessions after current one)
  const upcomingSessions = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => new Date(a.planned_date) - new Date(b.planned_date));
    const pendingList = sorted.filter(s => s.status === 'Pending' || s.status === 'In Progress');
    return pendingList.slice(1, 6).map(s => ({
      ...s,
      topicName: topicMap[s.topic_id] || 'Subject Material',
      subjectName: subjectMap[s.topic_id] || 'General',
      formattedDate: new Date(s.planned_date).toLocaleDateString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric'
      })
    }));
  }, [sessions, topicMap, subjectMap]);

  // Derived: Recent Activity Log
  const recentActivities = useMemo(() => {
    const logs = [];
    if (profile?.assessments?.length > 0) {
      logs.push({
        text: 'Assessment Completed',
        time: new Date(profile.assessments[profile.assessments.length - 1].assessment_date || Date.now()).toLocaleDateString()
      });
    }
    if (progress?.completed_topics?.length > 0) {
      logs.push({
        text: 'Study Session Completed',
        time: 'Recently'
      });
    }
    if (recommendations) {
      logs.push({
        text: 'Recommendations Generated',
        time: 'Recently'
      });
    }
    if (progress) {
      logs.push({
        text: 'Progress Updated',
        time: 'Recently'
      });
    }
    return logs;
  }, [profile, recommendations, progress]);

  // Compute total planned study hours
  const totalPlannedHours = useMemo(() => {
    return sessions.reduce((acc, s) => acc + s.estimated_hours, 0);
  }, [sessions]);

  if (!studentId) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '6rem auto', padding: '2rem' }}>
        <span style={{ fontSize: '5rem' }}>👋</span>
        <h2 className="mt-3">Welcome to Exam Prep Platform</h2>
        <p className="text-muted mb-4">Please log in or register to get access to your study dashboard.</p>
        <Link to="/login" className="btn btn-primary">Login Now →</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container animate-pulse" style={{ maxWidth: 1100, margin: '2rem auto', padding: '0 1.5rem' }}>
        <div className="skeleton skeleton-title" style={{ width: '30%', height: '2.5rem', marginBottom: '2rem' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="skeleton" style={{ height: '140px', borderRadius: '12px' }}></div>
          <div className="skeleton" style={{ height: '140px', borderRadius: '12px' }}></div>
          <div className="skeleton" style={{ height: '140px', borderRadius: '12px' }}></div>
        </div>
        <div className="skeleton" style={{ height: '350px', borderRadius: '12px' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '4rem auto', padding: '2rem' }}>
        <h2 style={{ color: '#ef4444' }}>Dashboard Sync Failed</h2>
        <p className="text-muted mb-4">{error}</p>
        <button className="btn btn-primary" onClick={fetchData}>Retry Sync</button>
      </div>
    );
  }

  // Empty state if onboarding or assessment is not fully complete
  if (!recommendations) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '6rem auto', padding: '2rem' }}>
        <span style={{ fontSize: '5rem' }}>🚀</span>
        <h2 className="mt-3">Get Started on your Study Journey</h2>
        <p className="text-muted mb-4">
          To unlock your personalized dashboard, you need to select an exam path and complete the initial familiarity assessment.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/exams" className="btn btn-primary">Continue Setup →</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page page-container animate-fade-in" style={{ maxWidth: 1100, margin: '2rem auto', padding: '0 1.5rem 4rem' }}>
      
      {/* 1. Welcome Card */}
      <div className="card mb-4" style={{ 
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%)', 
        border: '1px solid var(--border-color)', 
        borderRadius: '16px', 
        padding: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 'bold', margin: 0 }}>Welcome back, {student?.full_name || 'Student'}!</h1>
          <p className="text-muted mt-2 mb-0" style={{ fontSize: '1.05rem' }}>Continue your preparation journey.</p>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '0.75rem 1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', textAlign: 'right' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Exam Path</span>
          <strong>{selectedExam?.name || 'GATE'}</strong>
          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
            {recommendations.student_category} level
          </span>
        </div>
      </div>

      {/* 2. Preparation Overview Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card" style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Topics Selected</span>
          <h2 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{recommendations.study_plan.length}</h2>
        </div>
        <div className="card" style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Topics Completed</span>
          <h2 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{progress?.completed_topics?.length || 0}</h2>
        </div>
        <div className="card" style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Current Progress</span>
          <h2 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{progress?.overall_completion_percentage ? Math.round(progress.overall_completion_percentage) : 0}%</h2>
          <div className="progress-bar-bg" style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden', marginTop: '6px' }}>
            <div className="progress-bar-fill" style={{ height: '100%', background: 'var(--primary)', width: `${progress?.overall_completion_percentage || 0}%` }}></div>
          </div>
        </div>
        <div className="card" style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Study Streak</span>
          <h2 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{analytics?.study_streak || 0} Days</h2>
        </div>
        <div className="card" style={{ background: 'var(--bg-card)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Remaining Hours</span>
          <h2 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{Math.max(0, totalPlannedHours - (progress?.total_study_hours || 0)).toFixed(1)} hrs</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* 3. Continue Learning card */}
          {nextSession && (
            <div className="card" style={{ background: 'var(--bg-card)', border: '2px solid var(--primary)', borderRadius: '16px', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <span style={{ background: 'var(--primary)', color: 'white', fontSize: '0.75rem', padding: '3px 10px', borderRadius: '999px', fontWeight: 600 }}>Continue Learning</span>
                  <h2 style={{ margin: '0.5rem 0 0.2rem', fontSize: '1.6rem' }}>{topicMap[nextSession.topic_id] || 'Study Material'}</h2>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>{subjectMap[nextSession.topic_id] || 'General Topic'}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>Target Duration</span>
                  <strong>{nextSession.estimated_hours} Hours</strong>
                  {priorityMap[nextSession.topic_id] && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <span className={`badge ${priorityMap[nextSession.topic_id].badgeClass}`} style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px' }}>
                        {priorityMap[nextSession.topic_id].text} Priority
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <Link to="/study-plan" className="btn btn-primary" style={{ padding: '0.75rem 2rem', borderRadius: '8px' }}>
                Continue Learning →
              </Link>
            </div>
          )}

          {/* 4. AI Insights */}
          <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
             <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🧠</span> AI Insights
              </h3>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.95rem', lineHeight: '1.8' }}>
                {aiInsights.map((insight, idx) => (
                  <li key={idx}>{insight}</li>
                ))}
              </ul>
          </div>

          {/* 5 & 6. Focus Areas and Strong Topics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* 5. Focus Areas */}
            <div className="card" style={{ background: 'rgba(239, 68, 68, 0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.15)' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#dc2626', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🎯</span> Focus Areas
              </h3>
              {resolvedWeakest.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {resolvedWeakest.map((t, i) => (
                    <div key={i} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                      {t}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted" style={{ fontSize: '0.85rem', margin: 0 }}>No critical weaknesses identified.</p>
              )}
            </div>

            {/* 6. Strong Topics */}
            <div className="card" style={{ background: 'rgba(34, 197, 94, 0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#16a34a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>✓</span> Strong Topics
              </h3>
              {resolvedStrongest.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {resolvedStrongest.map((t, i) => (
                    <span key={i} style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#16a34a', padding: '0.4rem 0.75rem', borderRadius: '999px', fontSize: '0.8rem', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                      {t}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-muted" style={{ fontSize: '0.85rem', margin: 0 }}>Keep practicing to discover your strengths.</p>
              )}
            </div>
          </div>

          {/* 7. Upcoming sessions */}
          <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Upcoming Study Sessions</h3>
              <Link to="/study-plan" className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>View Full Study Plan</Link>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {upcomingSessions.length === 0 ? (
                <p className="text-muted text-center py-4">No upcoming sessions scheduled.</p>
              ) : (
                upcomingSessions.map((session) => (
                  <div key={session.topic_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>{session.topicName}</strong>
                      <span className="text-muted" style={{ fontSize: '0.75rem', display: 'inline-block', marginRight: '1rem' }}>📅 {session.formattedDate}</span>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>⏱️ {session.estimated_hours} hrs</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ background: session.status === 'In Progress' ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-secondary)', color: session.status === 'In Progress' ? '#f59e0b' : 'var(--text-muted)', fontSize: '0.75rem', padding: '4px 10px', borderRadius: '999px', border: `1px solid ${session.status === 'In Progress' ? 'rgba(245, 158, 11, 0.2)' : 'var(--border-color)'}` }}>
                        {session.status === 'Pending' ? 'Not Started' : session.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* 8. Quick Actions */}
          <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/study-plan" className="btn btn-primary" style={{ textAlign: 'center', fontSize: '0.9rem', padding: '0.6rem' }}>
                Continue Learning
              </Link>
              <Link to="/recommendations" className="btn btn-outline" style={{ textAlign: 'center', fontSize: '0.9rem', padding: '0.6rem' }}>
                View Recommendations
              </Link>
              <Link to="/study-plan" className="btn btn-outline" style={{ textAlign: 'center', fontSize: '0.9rem', padding: '0.6rem' }}>
                Open Study Plan
              </Link>
              <Link to="/progress" className="btn btn-outline" style={{ textAlign: 'center', fontSize: '0.9rem', padding: '0.6rem' }}>
                View Progress
              </Link>
              <Link to="/assessment" className="btn btn-outline" style={{ textAlign: 'center', fontSize: '0.9rem', padding: '0.6rem' }}>
                Retake Assessment
              </Link>
            </div>
          </div>

          {/* 10. Motivation card */}
          <div className="card" style={{ 
            background: 'var(--bg-card)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '12px', 
            padding: '1.5rem',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>💡</span>
            <p style={{ fontStyle: 'italic', fontSize: '0.95rem', margin: 0, lineHeight: '1.5', color: 'var(--text-main)' }}>
              "Success is the sum of small efforts, repeated day in and day out. Stay consistent."
            </p>
          </div>

          {/* 9. Recent Activity */}
          <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem' }}>Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentActivities.map((act, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', fontSize: '0.85rem' }}>
                  <span style={{ marginTop: '2px' }}>⏱️</span>
                  <div>
                    <p style={{ margin: 0, color: 'var(--text-main)' }}>{act.text}</p>
                    <span className="text-muted" style={{ fontSize: '0.7rem' }}>{act.time}</span>
                  </div>
                </div>
              ))}
              {recentActivities.length === 0 && (
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>No recent activity.</p>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
