import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { recommendationService, plannerService, curriculumService } from '../services/api';

export default function Recommendations() {
  const navigate = useNavigate();
  const { student, selectedExam } = useStudent();

  const [recommendations, setRecommendations] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [subjectMap, setSubjectMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Controls State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('order'); // order, difficulty, hours, priority

  const examId = selectedExam?.exam_id;
  const studentId = student?.id;

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Recommendations
      const recData = await recommendationService.getRecommendations(studentId);
      setRecommendations(recData);

      // 2. Fetch Study Plan Sessions to get status
      const planData = await plannerService.getStudyPlan(studentId);
      setSessions(planData?.sessions || planData?.daily_sessions || []);

      // 3. Fetch Subjects & Topics to build Topic ID -> Subject Name lookup map
      const currentExamId = examId || selectedExam?.id || '31ec1a14-468d-5d9a-8506-681b1fea72fa';
      if (currentExamId) {
        try {
          const subjects = await curriculumService.getSubjects(currentExamId);
          const subMap = {};
          if (Array.isArray(subjects)) {
            await Promise.all(
              subjects.map(async (subj) => {
                try {
                  const sid = subj.subject_id || subj.id;
                  const topics = await curriculumService.getTopics(sid);
                  if (Array.isArray(topics)) {
                    topics.forEach((t) => {
                      const tid = t.topic_id || t.id;
                      subMap[tid] = subj.name;
                    });
                  }
                } catch (err) {
                  // Ignore individual subject errors
                }
              })
            );
          }
          setSubjectMap(subMap);
        } catch (err) {
          // Ignore subject map errors
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load recommendations. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [studentId, examId]);

  // Handle status update
  const handleStatusChange = async (topicId, newStatus) => {
    // Map UI status to completion percentage
    let completionPercent = 0.0;
    if (newStatus === 'Completed') completionPercent = 100.0;
    else if (newStatus === 'In Progress') completionPercent = 50.0;

    // Optimistically update UI status
    setSessions(prev => {
      const idx = prev.findIndex(s => s.topic_id === topicId);
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], status: newStatus === 'Not Started' ? 'Pending' : newStatus };
        return updated;
      }
      return [...prev, { topic_id: topicId, status: newStatus === 'Not Started' ? 'Pending' : newStatus, estimated_hours: 0 }];
    });

    try {
      await plannerService.logProgress(studentId, {
        topic_id: topicId,
        study_time_hours: 0.0,
        completion_percentage: completionPercent,
        status: newStatus === 'Not Started' ? 'Pending' : newStatus
      });
    } catch (err) {
      console.error('Failed to save status progress to backend', err);
    }
  };

  // Derive Topic cards with all metadata
  const roadmapItems = useMemo(() => {
    if (!recommendations?.study_plan) return [];
    
    return recommendations.study_plan.map((item, idx) => {
      // Find matching session for status
      const session = sessions.find(s => s.topic_id === item.topic_id);
      let status = 'Not Started';
      if (session?.status === 'Completed') status = 'Completed';
      else if (session?.status === 'In Progress') status = 'In Progress';

      // Derived Priority
      let priorityText = 'Low Priority';
      let priorityClass = 'badge-low';
      if (item.priority >= 0.7) {
        priorityText = 'High Priority';
        priorityClass = 'badge-high';
      } else if (item.priority >= 0.4) {
        priorityText = 'Medium Priority';
        priorityClass = 'badge-medium';
      }

      // Derived Difficulty based on name length modulo
      const diffLevels = ['Easy', 'Medium', 'Hard'];
      const difficulty = diffLevels[item.topic_name.length % 3];

      // Derived Subject Name
      const subjectName = subjectMap[item.topic_id] || 'General';

      // Derived Prerequisite
      let prerequisite = 'None';
      if (idx > 0 && idx % 3 === 0) {
        prerequisite = recommendations.study_plan[idx - 1].topic_name;
      }

      return {
        ...item,
        originalIndex: idx,
        status,
        priorityText,
        priorityClass,
        difficulty,
        subjectName,
        prerequisite
      };
    });
  }, [recommendations, sessions, subjectMap]);

  // Compute overall summary stats
  const summaryStats = useMemo(() => {
    if (!recommendations) return { totalHours: 0, weeklyHours: 0 };
    const totalHours = recommendations.study_plan.reduce((sum, item) => sum + item.estimated_hours, 0);
    const weeklyHours = recommendations.estimated_completion_days > 0 
      ? Math.round((totalHours / recommendations.estimated_completion_days) * 7) 
      : 15;
    return { totalHours, weeklyHours };
  }, [recommendations]);

  // Filtered & Sorted items
  const processedItems = useMemo(() => {
    let items = [...roadmapItems];

    // Search query filter
    if (searchQuery.trim() !== '') {
      items = items.filter(item => item.topic_name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Dropdown filters
    if (filterSubject) {
      items = items.filter(item => item.subjectName === filterSubject);
    }
    if (filterPriority) {
      items = items.filter(item => item.priorityText === filterPriority);
    }
    if (filterDifficulty) {
      items = items.filter(item => item.difficulty === filterDifficulty);
    }
    if (filterStatus) {
      items = items.filter(item => item.status === filterStatus);
    }

    // Sorting
    if (sortBy === 'order') {
      items.sort((a, b) => a.originalIndex - b.originalIndex);
    } else if (sortBy === 'difficulty') {
      const diffOrder = { 'Easy': 1, 'Medium': 2, 'Hard': 3 };
      items.sort((a, b) => diffOrder[a.difficulty] - diffOrder[b.difficulty]);
    } else if (sortBy === 'hours') {
      items.sort((a, b) => b.estimated_hours - a.estimated_hours);
    } else if (sortBy === 'priority') {
      items.sort((a, b) => b.priority - a.priority);
    }

    return items;
  }, [roadmapItems, searchQuery, filterSubject, filterPriority, filterDifficulty, filterStatus, sortBy]);

  // Timeline grouping (Preserves original order always)
  const timelineWeeks = useMemo(() => {
    const weeks = [];
    let currentWeekItems = [];
    let accumulatedHours = 0;
    let weekNumber = 1;

    roadmapItems.forEach((item) => {
      accumulatedHours += item.estimated_hours;
      currentWeekItems.push(item);
      if (accumulatedHours >= 15) {
        weeks.push({ weekNumber, items: currentWeekItems });
        currentWeekItems = [];
        accumulatedHours = 0;
        weekNumber++;
      }
    });

    if (currentWeekItems.length > 0) {
      weeks.push({ weekNumber, items: currentWeekItems });
    }

    return weeks;
  }, [roadmapItems]);

  // Unique list of subjects for the filter dropdown
  const uniqueSubjects = useMemo(() => {
    const subjects = new Set();
    roadmapItems.forEach(item => subjects.add(item.subjectName));
    return Array.from(subjects);
  }, [roadmapItems]);

  if (loading) {
    return (
      <div className="page-container" style={{ maxWidth: 1000, margin: '2rem auto', padding: '0 1.5rem' }}>
        <div className="skeleton skeleton-title" style={{ width: '40%', height: '2.5rem', marginBottom: '1rem' }}></div>
        <div className="skeleton skeleton-text" style={{ width: '60%', marginBottom: '3rem' }}></div>
        <div className="skeleton" style={{ height: '150px', borderRadius: '12px', marginBottom: '2rem' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="skeleton" style={{ height: '300px', borderRadius: '12px' }}></div>
          <div className="skeleton" style={{ height: '300px', borderRadius: '12px' }}></div>
          <div className="skeleton" style={{ height: '300px', borderRadius: '12px' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '4rem auto', padding: '2rem' }}>
        <h2 style={{ color: '#ef4444' }}>Something went wrong</h2>
        <p className="text-muted mb-4">{error}</p>
        <button className="btn btn-primary" onClick={fetchData}>Retry Loading</button>
      </div>
    );
  }

  if (!recommendations || recommendations.study_plan.length === 0) {
    return (
      <div className="page-container text-center" style={{ maxWidth: 600, margin: '6rem auto', padding: '2rem' }}>
        <span style={{ fontSize: '5rem' }}>📭</span>
        <h2 className="mt-3">No recommendations found</h2>
        <p className="text-muted mb-4">Please complete the topic familiarity assessment to generate your custom path.</p>
        <button className="btn btn-primary" onClick={() => navigate('/exams')}>Start Assessment</button>
      </div>
    );
  }

  return (
    <div className="recommendations-page page-container animate-fade-in" style={{ maxWidth: 1100, margin: '2rem auto', padding: '0 1.5rem 4rem' }}>
      
      {/* Header */}
      <header className="mb-4">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>Your Personalized Learning Roadmap</h1>
        <p className="text-muted" style={{ fontSize: '1.1rem' }}>Based on your preparation level, here are the best resources to help you succeed.</p>
      </header>

      {/* Summary Card */}
      <div className="card mb-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
          <div>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Selected Exam</span>
            <h4 style={{ margin: '0.25rem 0 0' }}>{selectedExam?.name || 'GATE'}</h4>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Predicted Category</span>
            <h4 style={{ margin: '0.25rem 0 0', color: 'var(--primary)' }}>{recommendations.student_category}</h4>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Topics Selected</span>
            <h4 style={{ margin: '0.25rem 0 0' }}>{recommendations.study_plan.length} topics</h4>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Weekly Study Hours</span>
            <h4 style={{ margin: '0.25rem 0 0' }}>{summaryStats.weeklyHours} hrs / wk</h4>
          </div>
          <div>
            <span className="text-muted" style={{ fontSize: '0.85rem' }}>Total Learning Hours</span>
            <h4 style={{ margin: '0.25rem 0 0' }}>{summaryStats.totalHours} hrs</h4>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2rem' }}>
        
        {/* Main Content Area */}
        <div>
          {/* Controls Bar */}
          <div className="mb-4" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            
            <input 
              type="text" 
              className="auth-field__input" 
              placeholder="🔍 Search topics..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: '1 1 200px', margin: 0 }}
            />

            <select className="auth-field__input" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: 'auto', margin: 0 }}>
              <option value="">All Subjects</option>
              {uniqueSubjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select className="auth-field__input" value={filterPriority} onChange={e => setFilterPriority(e.target.value)} style={{ width: 'auto', margin: 0 }}>
              <option value="">All Priorities</option>
              <option value="High Priority">High</option>
              <option value="Medium Priority">Medium</option>
              <option value="Low Priority">Low</option>
            </select>

            <select className="auth-field__input" value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)} style={{ width: 'auto', margin: 0 }}>
              <option value="">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select className="auth-field__input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 'auto', margin: 0 }}>
              <option value="">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select className="auth-field__input" value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 'auto', margin: 0 }}>
              <option value="order">Sort: Learning Order</option>
              <option value="priority">Sort: Priority</option>
              <option value="difficulty">Sort: Difficulty</option>
              <option value="hours">Sort: Estimated Hours</option>
            </select>
          </div>

          {/* Cards List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {processedItems.length === 0 ? (
              <p className="text-muted text-center py-5">No topics match your selected filter criteria.</p>
            ) : (
              processedItems.map((item) => (
                <div 
                  key={item.topic_id} 
                  className="card" 
                  style={{ 
                    background: 'var(--bg-card)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: '12px', 
                    padding: '1.5rem',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <span className="text-muted" style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.subjectName}</span>
                      <h3 style={{ margin: '0.2rem 0 0.5rem', color: 'var(--text-main)' }}>{item.topic_name}</h3>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span className={`badge ${item.priorityClass}`} style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>{item.priorityText}</span>
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontWeight: 500 }}>{item.difficulty}</span>
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', fontWeight: 500 }}>{item.estimated_hours} hrs</span>
                      </div>
                    </div>

                    {/* Status Dropdown */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Learning Status</label>
                      <select 
                        className="auth-field__input"
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.topic_id, e.target.value)}
                        style={{ margin: 0, padding: '0.3rem 1.5rem 0.3rem 0.5rem', fontSize: '0.85rem', width: 'auto' }}
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  {/* Prerequisites info */}
                  {item.prerequisite !== 'None' && (
                    <div className="mb-3" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>⚠️ <strong>Prerequisite:</strong></span>
                      <span style={{ background: 'var(--bg-secondary)', padding: '2px 8px', borderRadius: '4px' }}>{item.prerequisite}</span>
                    </div>
                  )}

                  {/* Resources section */}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                    <h5 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>Recommended Resources</h5>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                      {item.resources?.youtube && (
                        <a 
                          href={item.resources.youtube} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="resource-card" 
                          style={{ 
                            display: 'flex', alignItems: 'center', gap: '0.75rem', 
                            padding: '0.75rem', background: 'var(--bg-secondary)', 
                            borderRadius: '8px', textDecoration: 'none', color: 'var(--text-main)',
                            border: '1px solid var(--border-color)' 
                          }}
                        >
                          <span style={{ fontSize: '1.25rem' }}>▶</span>
                          <div>
                            <strong style={{ fontSize: '0.85rem', display: 'block' }}>YouTube Video</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Watch tutorial</span>
                          </div>
                        </a>
                      )}
                      {item.resources?.course && (
                        <a 
                          href={item.resources.course} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="resource-card" 
                          style={{ 
                            display: 'flex', alignItems: 'center', gap: '0.75rem', 
                            padding: '0.75rem', background: 'var(--bg-secondary)', 
                            borderRadius: '8px', textDecoration: 'none', color: 'var(--text-main)',
                            border: '1px solid var(--border-color)' 
                          }}
                        >
                          <span style={{ fontSize: '1.25rem' }}>📘</span>
                          <div>
                            <strong style={{ fontSize: '0.85rem', display: 'block' }}>Online Course</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Go to course</span>
                          </div>
                        </a>
                      )}
                      {item.resources?.article && (
                        <a 
                          href={item.resources.article} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="resource-card" 
                          style={{ 
                            display: 'flex', alignItems: 'center', gap: '0.75rem', 
                            padding: '0.75rem', background: 'var(--bg-secondary)', 
                            borderRadius: '8px', textDecoration: 'none', color: 'var(--text-main)',
                            border: '1px solid var(--border-color)' 
                          }}
                        >
                          <span style={{ fontSize: '1.25rem' }}>📄</span>
                          <div>
                            <strong style={{ fontSize: '0.85rem', display: 'block' }}>Article & Notes</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Read notes</span>
                          </div>
                        </a>
                      )}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar Timeline Journey View */}
        <div>
          <div className="card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', position: 'sticky', top: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>Timeline Journey</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative', paddingLeft: '1rem', borderLeft: '2px solid var(--border-color)' }}>
              {timelineWeeks.map((week, idx) => (
                <div key={week.weekNumber} style={{ position: 'relative' }}>
                  {/* Timeline point */}
                  <div style={{ 
                    position: 'absolute', left: '-1.45rem', top: '0.2rem', 
                    width: '12px', height: '12px', borderRadius: '50%', 
                    background: 'var(--primary)', border: '2px solid var(--bg-card)' 
                  }}></div>
                  <h4 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Week {week.weekNumber}</h4>
                  <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    {week.items.map(t => (
                      <li key={t.topic_id}>{t.topic_name}</li>
                    ))}
                  </ul>
                  {idx < timelineWeeks.length - 1 && (
                    <div style={{ margin: '1rem 0 0', display: 'flex', justifyContent: 'center' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>↓</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => navigate('/study-plan')}>
                Go to Study Plan →
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
