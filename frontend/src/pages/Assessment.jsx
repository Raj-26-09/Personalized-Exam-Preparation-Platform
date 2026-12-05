import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { assessmentService, curriculumService } from '../services/api';

// ── Platform badge colors ────────────────────────────────────────────────────
const PLATFORM_COLORS = {
  YouTube: { bg: '#fee2e2', text: '#b91c1c', icon: '▶' },
  NPTEL: { bg: '#fef3c7', text: '#b45309', icon: '🎓' },
  GeeksforGeeks: { bg: '#dcfce7', text: '#15803d', icon: '💻' },
  Coursera: { bg: '#dbeafe', text: '#1e40af', icon: '📖' },
  Udemy: { bg: '#ede9fe', text: '#6d28d9', icon: '🎯' },
  default: { bg: '#f1f5f9', text: '#475569', icon: '📚' },
};

function getPlatformStyle(platform) {
  return PLATFORM_COLORS[platform] || PLATFORM_COLORS.default;
}

// ── Level badge config ────────────────────────────────────────────────────────
const LEVEL_CONFIG = {
  Beginner:     { color: '#15803d', bg: '#dcfce7', border: '#86efac', icon: '🌱', label: 'Beginner' },
  Intermediate: { color: '#b45309', bg: '#fef3c7', border: '#fcd34d', icon: '⚡', label: 'Intermediate' },
  Advanced:     { color: '#1e40af', bg: '#dbeafe', border: '#93c5fd', icon: '🚀', label: 'Advanced' },
};

// ── ResourceRoadmap sub-component ─────────────────────────────────────────────
function ResourceRoadmap({ resources, level, topicName }) {
  if (!resources || resources.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
        <p>No resources found for the <strong>{level}</strong> level yet. Check back after more content is added!</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
          📚 Recommended Resources for <span style={{ color: 'var(--primary)' }}>{topicName}</span>
        </h3>
        <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Curated for <strong>{level}</strong> level learners — ordered by recommendation priority
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        {resources.map((res, idx) => {
          const ps = getPlatformStyle(res.platform);
          return (
            <div
              key={res.id || idx}
              style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '1rem 1.25rem',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: '0.75rem',
                transition: 'box-shadow 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
            >
              {/* Priority number */}
              <div style={{
                width: '2rem', height: '2rem', borderRadius: '50%', flexShrink: 0,
                background: 'var(--primary-light)', color: 'var(--primary-text)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.85rem',
              }}>
                {idx + 1}
              </div>

              {/* Resource info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {res.resource_name}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {res.platform && (
                    <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 600, background: ps.bg, color: ps.text }}>
                      {ps.icon} {res.platform}
                    </span>
                  )}
                  {res.resource_type && (
                    <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '0.78rem', background: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }}>
                      {res.resource_type}
                    </span>
                  )}
                </div>
              </div>

              {/* Open link */}
              {res.url && (
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '0.4rem 1rem', borderRadius: '0.5rem', fontSize: '0.85rem',
                    fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0,
                    background: 'var(--primary)', color: '#fff', textDecoration: 'none',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--primary)'}
                >
                  Open →
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Message bubble ────────────────────────────────────────────────────────────
function MessageBubble({ msg }) {
  const isAI = msg.sender === 'ai';
  return (
    <div style={{
      display: 'flex', gap: '0.75rem',
      flexDirection: isAI ? 'row' : 'row-reverse',
      alignItems: 'flex-start',
    }}>
      {/* Avatar */}
      <div style={{
        width: '2.25rem', height: '2.25rem', borderRadius: '50%', flexShrink: 0,
        background: isAI
          ? 'linear-gradient(135deg, #2563eb, #7c3aed)'
          : 'linear-gradient(135deg, #0891b2, #0e7490)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1rem', boxShadow: 'var(--shadow-sm)',
      }}>
        {isAI ? '🤖' : '👤'}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '80%',
        padding: '0.875rem 1.125rem',
        borderRadius: isAI ? '0 1rem 1rem 1rem' : '1rem 0 1rem 1rem',
        background: isAI ? 'var(--bg-surface)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)',
        color: isAI ? 'var(--text-primary)' : '#fff',
        border: isAI ? '1px solid var(--border)' : 'none',
        boxShadow: 'var(--shadow-sm)',
        fontSize: '0.95rem', lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
      }}>
        {msg.content}
        <div style={{ fontSize: '0.75rem', marginTop: '0.4rem', opacity: 0.55 }}>
          {isAI ? 'AI Assessor' : 'You'}
        </div>
      </div>
    </div>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
      <div style={{
        width: '2.25rem', height: '2.25rem', borderRadius: '50%',
        background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
      }}>🤖</div>
      <div style={{
        padding: '0.875rem 1.125rem', background: 'var(--bg-surface)',
        border: '1px solid var(--border)', borderRadius: '0 1rem 1rem 1rem',
        display: 'flex', gap: '5px', alignItems: 'center',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: '50%', background: 'var(--text-muted)',
            animation: 'pulse 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Main Assessment Page ──────────────────────────────────────────────────────
export default function Assessment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { student, isAuthenticated, onboardingData } = useStudent();

  // If user hasn't logged in or created an account, redirect to signup/register
  if (!isAuthenticated && !student) {
    return <Navigate to="/register" state={{ redirectTo: '/assessment' }} replace />;
  }

  // Topic info can come from router state (from TopicPicker) OR from onboarding
  const routerTopic = location.state?.topic;

  const [topic, setTopic] = useState(routerTopic || null);
  const [phase, setPhase] = useState('select'); // 'select' | 'chat' | 'result'

  // Assessment state
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Result state
  const [predictedLevel, setPredictedLevel] = useState(null);
  const [resources, setResources] = useState([]);

  // Topic picker state
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [loadingTopics, setLoadingTopics] = useState(false);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // If a topic was passed via router state, jump to chat immediately
  useEffect(() => {
    if (routerTopic && student) {
      handleStartAssessment(routerTopic);
    }
  }, []); // eslint-disable-line

  // Load exams for topic picker
  useEffect(() => {
    if (!routerTopic) {
      curriculumService.getExams().then(data => setExams(Array.isArray(data) ? data : [])).catch(() => {});
    }
  }, [routerTopic]);

  useEffect(() => {
    if (selectedExamId) {
      curriculumService.getSubjects(selectedExamId).then(data => {
        setSubjects(Array.isArray(data) ? data : []);
        setSelectedSubjectId('');
        setTopics([]);
      }).catch(() => {});
    }
  }, [selectedExamId]);

  useEffect(() => {
    if (selectedSubjectId) {
      setLoadingTopics(true);
      curriculumService.getTopics(selectedSubjectId)
        .then(data => setTopics(Array.isArray(data) ? data : []))
        .catch(() => {})
        .finally(() => setLoadingTopics(false));
    }
  }, [selectedSubjectId]);

  const handleStartAssessment = async (selectedTopic) => {
    if (!student) return;
    setError(null);
    setIsLoading(true);
    setPhase('chat');
    setTopic(selectedTopic);
    setMessages([]);

    try {
      const res = await assessmentService.startAssessment(student.id, selectedTopic.id);
      setSessionId(res.session_id);
      setMessages([{
        id: res.initial_message.id,
        sender: 'ai',
        content: res.initial_message.content,
        turn_number: res.initial_message.turn_number,
      }]);
    } catch (err) {
      setError(err.message || 'Failed to start assessment. Check your API key.');
      setPhase('select');
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleSend = async () => {
    const answer = inputValue.trim();
    if (!answer || isLoading || !sessionId) return;

    // Optimistically add student message
    const studentMsg = { id: Date.now(), sender: 'student', content: answer };
    setMessages(prev => [...prev, studentMsg]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      const res = await assessmentService.submitAnswer(sessionId, answer);

      // Add AI response
      setMessages(prev => [...prev, {
        id: res.ai_response.id,
        sender: 'ai',
        content: res.ai_response.content,
        turn_number: res.ai_response.turn_number,
      }]);

      // Handle completion
      if (res.is_complete) {
        // Fetch full results
        const results = await assessmentService.getAssessmentResults(sessionId);
        setPredictedLevel(results.predicted_level);
        setResources(results.recommended_resources || []);
        setPhase('result');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit answer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Phase: Topic Selector ─────────────────────────────────────────────────
  if (phase === 'select') {
    return (
      <div style={{ maxWidth: 680, margin: '2.5rem auto', padding: '0 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', margin: '0 auto 1.25rem',
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem',
            boxShadow: '0 10px 25px rgba(37,99,235,0.3)',
          }}>🧠</div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
            AI Assessment
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Select a topic to begin an adaptive, conversational assessment powered by Gemini AI.
          </p>
        </div>

        {error && (
          <div style={{ padding: '0.875rem 1.25rem', background: 'var(--error-light)', color: 'var(--error-text)', borderRadius: '0.625rem', border: '1px solid var(--error)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '1rem', padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Exam */}
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                Select Exam
              </label>
              <select
                value={selectedExamId}
                onChange={e => setSelectedExamId(e.target.value)}
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
              >
                <option value="">-- Choose an exam --</option>
                {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>

            {/* Subject */}
            {selectedExamId && (
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                  Select Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={e => setSelectedSubjectId(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                >
                  <option value="">-- Choose a subject --</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}

            {/* Topic */}
            {selectedSubjectId && (
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                  Select Topic
                </label>
                {loadingTopics ? (
                  <div style={{ padding: '1rem', color: 'var(--text-muted)', textAlign: 'center' }}>Loading topics…</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '280px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                    {topics.map(t => (
                      <button
                        key={t.id}
                        onClick={() => handleStartAssessment(t)}
                        style={{
                          padding: '0.875rem 1.125rem', borderRadius: '0.625rem', border: '1px solid var(--border)',
                          background: 'var(--bg-surface-2)', color: 'var(--text-primary)', cursor: 'pointer',
                          textAlign: 'left', fontSize: '0.95rem', fontWeight: 500,
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--primary-light)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-surface-2)'; }}
                      >
                        <span>{t.name}</span>
                        {t.difficulty && (
                          <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: '999px', background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
                            {t.difficulty}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Phase: Chat ──────────────────────────────────────────────────────────────
  const levelCfg = predictedLevel ? LEVEL_CONFIG[predictedLevel] || LEVEL_CONFIG.Intermediate : null;

  return (
    <div style={{
      maxWidth: 780, margin: '0 auto', padding: '1rem 1.5rem 2rem',
      display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)',
    }}>
      {/* ── Chat Header ── */}
      <div style={{
        padding: '1rem 1.25rem', background: 'var(--bg-surface)', border: '1px solid var(--border)',
        borderRadius: '1rem', marginBottom: '1rem', boxShadow: 'var(--shadow-sm)',
        display: 'flex', alignItems: 'center', gap: '1rem',
      }}>
        <div style={{
          width: '3rem', height: '3rem', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
        }}>🧠</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {topic?.name || 'Topic Assessment'}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary-text)', fontWeight: 600 }}>
              AI Assessment
            </span>
            {topic?.difficulty && (
              <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: '999px', background: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }}>
                {topic.difficulty}
              </span>
            )}
            {topic?.estimated_hours && (
              <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: '999px', background: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }}>
                ⏱ ~{topic.estimated_hours}h
              </span>
            )}
          </div>
        </div>
        {phase !== 'select' && (
          <button
            onClick={() => { setPhase('select'); setMessages([]); setSessionId(null); setError(null); }}
            style={{ padding: '0.4rem 0.875rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--bg-surface-2)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem', whiteSpace: 'nowrap', fontWeight: 500 }}
          >
            ← New Topic
          </button>
        )}
      </div>

      {error && (
        <div style={{ padding: '0.75rem 1rem', background: 'var(--error-light)', color: 'var(--error-text)', borderRadius: '0.5rem', border: '1px solid var(--error)', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
          ⚠️ {error}
        </div>
      )}

      {/* ── Message Feed ── */}
      <div
        ref={scrollRef}
        style={{
          flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem',
          padding: '1rem', background: 'var(--bg-body)', borderRadius: '1rem',
          border: '1px solid var(--border)', marginBottom: '1rem',
          scrollbarWidth: 'thin', scrollbarColor: 'var(--border) transparent',
        }}
      >
        {messages.length === 0 && isLoading && <TypingIndicator />}
        {messages.map((msg, idx) => (
          <MessageBubble key={msg.id || idx} msg={msg} />
        ))}
        {isLoading && messages.length > 0 && phase === 'chat' && <TypingIndicator />}
      </div>

      {/* ── Result Panel (shown when complete) ── */}
      {phase === 'result' && levelCfg && (
        <div style={{
          padding: '1.5rem', background: 'var(--bg-surface)', border: `2px solid ${levelCfg.border}`,
          borderRadius: '1rem', marginBottom: '1rem', boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{
              width: '3.5rem', height: '3.5rem', borderRadius: '50%', background: levelCfg.bg,
              border: `2px solid ${levelCfg.border}`, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.75rem',
            }}>{levelCfg.icon}</div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Assessment Complete
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: levelCfg.color }}>
                {levelCfg.label}
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <ResourceRoadmap resources={resources} level={predictedLevel} topicName={topic?.name} />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/study-plan')}
              style={{
                padding: '0.75rem 1.5rem', background: 'var(--primary)', color: '#fff',
                border: 'none', borderRadius: '0.625rem', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem',
              }}
            >
              View Study Plan →
            </button>
            <button
              onClick={() => { setPhase('select'); setMessages([]); setSessionId(null); setPredictedLevel(null); setResources([]); setError(null); }}
              style={{
                padding: '0.75rem 1.5rem', background: 'var(--bg-surface-2)', color: 'var(--text-primary)',
                border: '1px solid var(--border)', borderRadius: '0.625rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.95rem',
              }}
            >
              Assess Another Topic
            </button>
          </div>
        </div>
      )}

      {/* ── Input Area ── */}
      {phase === 'chat' && (
        <div style={{
          display: 'flex', gap: '0.75rem', alignItems: 'flex-end',
          background: 'var(--bg-surface)', border: '1px solid var(--border)',
          borderRadius: '1rem', padding: '0.75rem', boxShadow: 'var(--shadow-sm)',
        }}>
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer… (Enter to send, Shift+Enter for new line)"
            disabled={isLoading}
            rows={2}
            style={{
              flex: 1, border: 'none', outline: 'none', resize: 'none', fontSize: '0.95rem',
              background: 'transparent', color: 'var(--text-primary)', fontFamily: 'inherit',
              lineHeight: 1.5, padding: '0.25rem 0',
            }}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
            title="Send (Enter)"
            style={{
              width: '2.75rem', height: '2.75rem', borderRadius: '50%', flexShrink: 0,
              background: isLoading || !inputValue.trim() ? 'var(--bg-surface-3)' : 'var(--primary)',
              color: isLoading || !inputValue.trim() ? 'var(--text-muted)' : '#fff',
              border: 'none', cursor: isLoading || !inputValue.trim() ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
              transition: 'background 0.2s',
            }}
          >
            {isLoading ? '⏳' : '↑'}
          </button>
        </div>
      )}
    </div>
  );
}
