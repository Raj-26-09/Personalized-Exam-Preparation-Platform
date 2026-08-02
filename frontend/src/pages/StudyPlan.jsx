import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { plannerService, recommendationService, curriculumService } from '../services/api';

export default function StudyPlan() {
  const navigate = useNavigate();
  const { student, selectedExam } = useStudent();

  const [sessions, setSessions] = useState([]);
  const [progress, setProgress] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [subjectMap, setSubjectMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View mode: 'timeline' or 'calendar'
  const [viewMode, setViewMode] = useState('timeline');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  const studentId = student?.id;
  const examId = selectedExam?.exam_id || selectedExam?.id;

  const fetchData = async () => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch study sessions
      const planRes = await plannerService.getStudyPlan(studentId);
      setSessions(planRes.sessions || []);

      // 2. Fetch progress metrics
      const progRes = await plannerService.getProgress(studentId);
      setProgress(progRes);

      // 3. Fetch recommendations to map topic details (names, priority, resources)
      const recRes = await recommendationService.getRecommendations(studentId);
      setRecommendations(recRes);

      // 4. Fetch subject details for dynamic mapping
      if (examId) {
        const subjects = await curriculumService.getSubjects(examId);
        const subMap = {};
        await Promise.all(
          subjects.map(async (subj) => {
            const sId = subj.subject_id || subj.id;
            try {
              const topics = await curriculumService.getTopics(sId);
              topics.forEach((t) => {
                const tId = t.topic_id || t.id;
                subMap[tId] = subj.name;
              });
            } catch (err) {
              console.error(err);
            }
          })
        );
        setSubjectMap(subMap);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch your study plan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!studentId) {
      navigate('/exams');
      return;
    }
    fetchData();
  }, [studentId, examId]);

  // Handle session status update
  const handleStatusChange = async (topicId, newStatus) => {
    let completionPercent = 0.0;
    if (newStatus === 'Completed') completionPercent = 100.0;
    else if (newStatus === 'In Progress') completionPercent = 50.0;

    // Optimistic UI update
    setSessions(prev => {
      return prev.map(s => {
        if ((s.topic_id || s.id) === topicId) {
          return { ...s, status: newStatus === 'Not Started' ? 'Pending' : newStatus };
        }
        return s;
      });
    });

    try {
      // Save progress to backend
      await plannerService.logProgress(studentId, {
        topic_id: topicId,
        study_time_hours: 0.0,
        completion_percentage: completionPercent,
        status: newStatus === 'Not Started' ? 'Pending' : newStatus
      });
      
      // Refresh progress metrics from backend
      const progRes = await plannerService.getProgress(studentId);
      setProgress(progRes);
    } catch (err) {
      console.error('Failed to log session progress:', err);
    }
  };

  // Re-generate study plan trigger
  const handleGeneratePlan = async () => {
    setLoading(true);
    try {
      await plannerService.getStudyPlan(studentId); // GET triggers regeneration in backend
      await fetchData();
    } catch (err) {
      setError('Failed to generate study plan.');
      setLoading(false);
    }
  };

  // Map study plan items to include details (topic_name, priority, subject, etc.)
  const detailedSessions = useMemo(() => {
    return sessions.map((session) => {
      const sTopicId = session.topic_id || session.id;
      // Find matching recommendation details
      const recItem = recommendations?.study_plan?.find(r => (r.topic_id || r.id) === sTopicId);

      
      let statusText = 'Not Started';
      if (session.status === 'Completed') statusText = 'Completed';
      else if (session.status === 'In Progress') statusText = 'In Progress';

      // Derived Priority from recommendations metadata
      let priorityText = 'Low';
      let priorityClass = 'badge-low';
      if (recItem) {
        if (recItem.priority >= 0.7) {
          priorityText = 'High';
          priorityClass = 'badge-high';
        } else if (recItem.priority >= 0.4) {
          priorityText = 'Medium';
          priorityClass = 'badge-medium';
        }
      }

      return {
        ...session,
        topicName: recItem?.topic_name || 'Loading Topic...',
        subjectName: subjectMap[session.topic_id] || 'General',
        priorityText,
        priorityClass,
        statusText,
        formattedDate: new Date(session.planned_date).toLocaleDateString(undefined, {
          weekday: 'short', month: 'short', day: 'numeric'
        }),
        rawDateString: new Date(session.planned_date).toDateString()
      };
    });
  }, [sessions, recommendations, subjectMap]);

  // Apply filters and searches
  const processedSessions = useMemo(() => {
    let list = [...detailedSessions];

    if (searchQuery.trim() !== '') {
      list = list.filter(s => s.topicName.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (filterSubject) {
      list = list.filter(s => s.subjectName === filterSubject);
    }
    if (filterStatus) {
      list = list.filter(s => s.statusText === filterStatus);
    }
    if (filterPriority) {
      list = list.filter(s => s.priorityText === filterPriority);
    }

    return list;
  }, [detailedSessions, searchQuery, filterSubject, filterStatus, filterPriority]);

  // Unique list of subjects for dropdown filtering
  const uniqueSubjects = useMemo(() => {
    const subs = new Set();
    detailedSessions.forEach(s => subs.add(s.subjectName));
    return Array.from(subs);
  }, [detailedSessions]);

  // Calendar View helper: Group sessions by week for visual layout
  const calendarWeeks = useMemo(() => {
    const weeks = [];
    let currentWeek = [];
    
    // Group sorted by planned_date
    const sorted = [...detailedSessions].sort((a, b) => new Date(a.planned_date) - new Date(b.planned_date));
    
    sorted.forEach((session, index) => {
      currentWeek.push(session);
      // Group every 7 days (sessions) into a row representational of a week
      if (currentWeek.length === 7 || index === sorted.length - 1) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    return weeks;
  }, [detailedSessions]);

  if (loading) {
    return (
      <div className="page-container animate-pulse" style={{ maxWidth: 1000, margin: '2rem auto', padding: '0 1.5rem' }}>
        <div className="skeleton skeleton-title" style={{ width: '35%', height: '2.5rem', marginBottom: '1rem' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '50%', marginBottom: '3rem' }}></div>
        <div className="skeleton" style={{ height: '140px', borderRadius: '12px', marginBottom: '2rem' }}></div>
        <div className="skeleton" style={{ height: '400px', borderRadius: '12px' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '4rem auto', padding: '2rem' }}>
        <h2 style={{ color: '#ef4444' }}>Error Loading Study Plan</h2>
        <p className="text-muted mb-4">{error}</p>
        <button className="btn btn-primary" onClick={fetchData}>Retry</button>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '6rem auto', padding: '2rem' }}>
        <span style={{ fontSize: '5rem' }}>🗓️</span>
        <h2 className="mt-3">No study plan has been generated yet</h2>
        <p className="text-muted mb-4">Click below to generate a tailored preparation schedule based on your onboarding preferences.</p>
        <button className="btn btn-primary" onClick={handleGeneratePlan}>Generate Study Plan</button>
      </div>
    );
  }

  return (
    <div className="study-plan-page page-container animate-fade-in" style={{ maxWidth: 1100, margin: '2rem auto', padding: '0 1.5rem 4rem' }}>
      
      {/* Header */}
      <header className="mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>My Personalized Study Plan</h1>
          <p className="text-muted" style={{ fontSize: '1.1rem' }}>Follow this roadmap to prepare efficiently.</p>
        </div>
        
        {/* Toggle between Timeline & Calendar */}
        <div style={{ background: 'var(--bg-secondary)', padding: '4px', borderRadius: '8px', display: 'flex', gap: '4px', border: '1px solid var(--border-color)' }}>
          <button 
            className={`btn ${viewMode === 'timeline' ? 'btn-primary' : ''}`} 
            style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: viewMode === 'timeline' ? '' : 'transparent', color: viewMode === 'timeline' ? '' : 'var(--text-main)', border: 'none' }}
            onClick={() => setViewMode('timeline')}
          >
            Timeline View
          </button>
          <button 
            className={`btn ${viewMode === 'calendar' ? 'btn-primary' : ''}`} 
            style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: viewMode === 'calendar' ? '' : 'transparent', color: viewMode === 'calendar' ? '' : 'var(--text-main)', border: 'none' }}
            onClick={() => setViewMode('calendar')}
          >
            Calendar View
          </button>
        </div>
      </header>

      {/* Summary Card & Progress */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Planner Summary */}
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--primary)' }}>Planner Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
            <div>
              <span className="text-muted">Exam Path</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: 'bold' }}>{selectedExam?.name || 'GATE'}</p>
            </div>
            <div>
              <span className="text-muted">Target Category</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: 'bold', color: 'var(--primary)' }}>{recommendations?.student_category || 'Beginner'}</p>
            </div>
            <div>
              <span className="text-muted">Estimated Completion</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: 'bold' }}>{progress?.estimated_remaining_days || 0} days</p>
            </div>
            <div>
              <span className="text-muted">Daily Study Target</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: 'bold' }}>{progress?.total_study_hours ? 'Flexible' : '3-4 hrs'}</p>
            </div>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--primary)' }}>Overall Progress</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            <span>Completion Rate</span>
            <strong>{progress?.overall_completion_percentage ? Math.round(progress.overall_completion_percentage) : 0}%</strong>
          </div>
          
          <div className="progress-bar-bg" style={{ height: '10px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden', marginBottom: '1.5rem' }}>
            <div 
              className="progress-bar-fill" 
              style={{ 
                height: '100%', 
                background: 'var(--primary)', 
                width: `${progress?.overall_completion_percentage || 0}%`,
                transition: 'width 0.3s ease'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span>Completed: <strong>{progress?.completed_topics?.length || 0}</strong></span>
            <span>Pending: <strong>{progress?.pending_topics?.length || 0}</strong></span>
            <span>Total: <strong>{sessions.length}</strong></span>
          </div>
        </div>

      </div>

      {/* Filter & Search Bar */}
      <div className="mb-4" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <input 
          type="text" 
          className="auth-field__input" 
          placeholder="🔍 Search sessions by topic..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ flex: '1 1 250px', margin: 0 }}
        />

        <select className="auth-field__input" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: 'auto', margin: 0 }}>
          <option value="">All Subjects</option>
          {uniqueSubjects.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select className="auth-field__input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 'auto', margin: 0 }}>
          <option value="">All Statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select className="auth-field__input" value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ width: 'auto', margin: 0 }}>
          <option value="">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* TIMELINE VIEW */}
      {viewMode === 'timeline' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {processedSessions.length === 0 ? (
            <p className="text-muted text-center py-5">No study sessions match your filter criteria.</p>
          ) : (
            processedSessions.map((session) => (
              <div 
                key={session.topic_id} 
                className="card" 
                style={{ 
                  background: 'var(--bg-card)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '12px', 
                  padding: '1.5rem',
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  alignItems: 'center',
                  gap: '1.5rem'
                }}
              >
                {/* Date / Calendar badge */}
                <div style={{ 
                  background: 'var(--bg-secondary)', 
                  padding: '0.75rem 1rem', 
                  borderRadius: '8px', 
                  textAlign: 'center',
                  minWidth: '85px',
                  border: '1px solid var(--border-color)'
                }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>
                    {session.formattedDate.split(',')[0]}
                  </span>
                  <strong style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>
                    {session.formattedDate.split(',')[1]}
                  </strong>
                </div>

                {/* Topic Info */}
                <div>
                  <span className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>{session.subjectName}</span>
                  <h3 style={{ margin: '0.1rem 0 0.4rem', fontSize: '1.15rem' }}>{session.topicName}</h3>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className={`badge ${session.priorityClass}`} style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '4px' }}>{session.priorityText} Priority</span>
                    <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '4px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>{session.estimated_hours} Hours</span>
                  </div>
                </div>

                {/* Status selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>Status</span>
                  <select 
                    className="auth-field__input"
                    value={session.statusText}
                    onChange={(e) => handleStatusChange(session.topic_id, e.target.value)}
                    style={{ margin: 0, padding: '0.25rem 1.25rem 0.25rem 0.5rem', fontSize: '0.85rem', width: 'auto' }}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

              </div>
            ))
          )}
        </div>
      )}

      {/* CALENDAR VIEW */}
      {viewMode === 'calendar' && (
        <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', textAlign: 'center', marginBottom: '10px', fontWeight: 'bold', fontSize: '0.9rem' }}>
            <div>Day 1</div>
            <div>Day 2</div>
            <div>Day 3</div>
            <div>Day 4</div>
            <div>Day 5</div>
            <div>Day 6</div>
            <div>Day 7</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {calendarWeeks.map((week, wIdx) => (
              <div key={wIdx} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
                {week.map((session) => {
                  let statusBg = 'var(--bg-secondary)';
                  let statusBorder = 'var(--border-color)';
                  if (session.statusText === 'Completed') {
                    statusBg = 'rgba(34, 197, 94, 0.1)';
                    statusBorder = 'rgba(34, 197, 94, 0.3)';
                  } else if (session.statusText === 'In Progress') {
                    statusBg = 'rgba(245, 158, 11, 0.1)';
                    statusBorder = 'rgba(245, 158, 11, 0.3)';
                  }

                  return (
                    <div 
                      key={session.topic_id} 
                      style={{ 
                        background: statusBg, 
                        border: `1px solid ${statusBorder}`,
                        borderRadius: '8px', 
                        padding: '10px', 
                        fontSize: '0.8rem',
                        textAlign: 'left',
                        minHeight: '100px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>{session.formattedDate}</span>
                        <strong style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginTop: '4px', color: 'var(--text-main)' }}>
                          {session.topicName}
                        </strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                        <span className={`badge ${session.priorityClass}`} style={{ fontSize: '0.65rem', padding: '0px 4px', scale: '0.9' }}>{session.priorityText}</span>
                        
                        <select 
                          value={session.statusText}
                          onChange={(e) => handleStatusChange(session.topic_id, e.target.value)}
                          style={{ background: 'transparent', border: 'none', fontSize: '0.7rem', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}
                        >
                          <option value="Not Started">Start</option>
                          <option value="In Progress">Progress</option>
                          <option value="Completed">Done</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
                {/* Pad out the week if it has fewer than 7 days */}
                {week.length < 7 && Array.from({ length: 7 - week.length }).map((_, i) => (
                  <div key={`empty-${i}`} style={{ background: 'var(--bg-secondary)', opacity: 0.3, borderRadius: '8px', minHeight: '100px' }}></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
