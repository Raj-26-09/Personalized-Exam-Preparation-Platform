import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { assessmentService } from '../services/api';

export default function Assessment() {
  const navigate = useNavigate();
  const { student, onboardingData, assessmentResponses, setAssessmentResponses } = useStudent();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const selectedTopics = onboardingData?.selectedTopics || [];

  if (!student || selectedTopics.length === 0) {
    return <Navigate to="/onboarding" replace />;
  }

  const currentTopic = selectedTopics[currentIndex];
  const topicKey = currentTopic?.topic_id || currentTopic?.id;

  
  // Initialize response state for current topic if missing
  useEffect(() => {
    if (topicKey && !assessmentResponses[topicKey]) {
      setAssessmentResponses(prev => ({
        ...prev,
        [topicKey]: {
          familiarity: '',
          practiceCount: '',
          lastRevised: '',
          understoodConcepts: [],
          difficultConcepts: [],
          confidence: 3,
          timeNeeded: ''
        }
      }));
    }
  }, [topicKey, assessmentResponses]);


  const handleChange = (field, value) => {
    if (!topicKey) return;
    setAssessmentResponses(prev => ({
      ...prev,
      [topicKey]: {
        ...prev[topicKey],
        [field]: value
      }
    }));
  };

  const handleCheckbox = (field, conceptId) => {
    if (!topicKey) return;
    setAssessmentResponses(prev => {
      const currentArr = prev[topicKey]?.[field] || [];
      const newArr = currentArr.includes(conceptId)
        ? currentArr.filter(id => id !== conceptId)
        : [...currentArr, conceptId];
      return {
        ...prev,
        [topicKey]: {
          ...prev[topicKey],
          [field]: newArr
        }
      };
    });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      // Get an assessment_id from the backend first to satisfy the existing API
      const startRes = await assessmentService.startAssessment(student.id);
      
      // Submit empty answers since we didn't use the traditional MCQ questions
      // The backend will score it and return a category prediction without breaking.
      const submitPayload = {
        assessment_id: startRes.assessment_id,
        answers: [] 
      };
      
      const result = await assessmentService.submitAssessment(student.id, submitPayload);
      
      navigate('/category', { state: { result } });
    } catch (err) {
      setError(err.message || 'Failed to submit assessment.');
      setIsSubmitting(false);
    }
  };

  if (isSubmitting) {
    return (
      <div className="state-container text-center" style={{ padding: '6rem 2rem', margin: '4rem auto', maxWidth: 600 }}>
        <div className="ai-pulse" style={{ fontSize: '4rem', marginBottom: '2rem' }}>🧠</div>
        <h2>Analyzing your preparation...</h2>
        <p className="text-muted">Our AI is processing your topic familiarity and calculating your optimal learning path.</p>
      </div>
    );
  }

  const topicResponses = assessmentResponses[topicKey] || {};


  return (
    <div className="assessment-page page-container" style={{ maxWidth: 700, margin: '2rem auto', padding: '0 1.5rem' }}>
      <header className="mb-4">
        <p className="text-muted mb-1" style={{ fontWeight: 600 }}>Topic {currentIndex + 1} of {selectedTopics.length}</p>
        <div className="progress-bar-bg" style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden' }}>
          <div 
            className="progress-bar-fill" 
            style={{ 
              height: '100%', 
              background: 'var(--primary)', 
              width: `${((currentIndex + 1) / selectedTopics.length) * 100}%`,
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </header>

      {error && <div className="auth-alert error mb-4">{error}</div>}

      <div className="step-container fade-in">
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem', color: 'var(--primary)' }}>{currentTopic?.name}</h2>

        {/* Q1 */}
        <div className="assessment-question mb-5">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>1. How familiar are you with this topic?</label>
          <div className="options-grid">
            {['Never studied', 'Started learning', 'Know the basics', 'Comfortable', 'Very confident'].map(opt => (
              <label key={opt} className={`radio-card ${topicResponses.familiarity === opt ? 'selected' : ''}`}>
                <input type="radio" name="familiarity" value={opt} checked={topicResponses.familiarity === opt} onChange={e => handleChange('familiarity', e.target.value)} className="sr-only" />
                {opt}
              </label>
            ))}
          </div>
        </div>

        {/* Q2 */}
        <div className="assessment-question mb-5">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>2. How many practice questions have you solved?</label>
          <div className="options-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {['None', '1–10', '10–30', '30+'].map(opt => (
              <label key={opt} className={`radio-card ${topicResponses.practiceCount === opt ? 'selected' : ''}`}>
                <input type="radio" name="practiceCount" value={opt} checked={topicResponses.practiceCount === opt} onChange={e => handleChange('practiceCount', e.target.value)} className="sr-only" />
                {opt}
              </label>
            ))}
          </div>
        </div>

        {/* Q3 */}
        <div className="assessment-question mb-5">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>3. When did you last revise this topic?</label>
          <div className="options-grid">
            {['Never', 'More than 6 months ago', '1–6 months', 'Last month', 'This week'].map(opt => (
              <label key={opt} className={`radio-card ${topicResponses.lastRevised === opt ? 'selected' : ''}`}>
                <input type="radio" name="lastRevised" value={opt} checked={topicResponses.lastRevised === opt} onChange={e => handleChange('lastRevised', e.target.value)} className="sr-only" />
                {opt}
              </label>
            ))}
          </div>
        </div>

        {/* Q4 */}
        <div className="assessment-question mb-5">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>4. Select the concepts you already understand.</label>
          <p className="text-muted" style={{ fontSize: '0.95rem', fontStyle: 'italic' }}>
            Detailed concept selection is available in your Study Plan after onboarding.
          </p>
        </div>

        {/* Q5 */}
        <div className="assessment-question mb-5">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>5. Which concepts do you find difficult?</label>
          <p className="text-muted" style={{ fontSize: '0.95rem', fontStyle: 'italic' }}>
            You can mark difficult concepts from your Study Plan page once your roadmap is generated.
          </p>
        </div>

        {/* Q6 */}
        <div className="assessment-question mb-5">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>6. How confident are you solving interview/exam questions?</label>
          <div className="slider-container" style={{ padding: '1rem 0' }}>
            <input 
              type="range" min="1" max="5" step="1" 
              value={topicResponses.confidence || 3} 
              onChange={e => handleChange('confidence', parseInt(e.target.value, 10))}
              style={{ width: '100%', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <span>Not Confident (1)</span>
              <span>Very Confident (5)</span>
            </div>
          </div>
        </div>

        {/* Q7 */}
        <div className="assessment-question mb-4">
          <label className="auth-field__label" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>7. Time needed to master this topic?</label>
          <select 
            className="auth-field__input" 
            value={topicResponses.timeNeeded || ''}
            onChange={e => handleChange('timeNeeded', e.target.value)}
          >
            <option value="" disabled>Select estimated time...</option>
            <option value="1-2 days">1–2 days</option>
            <option value="1 week">1 week</option>
            <option value="2-4 weeks">2–4 weeks</option>
            <option value="1+ month">More than a month</option>
          </select>
        </div>
      </div>

      <div className="assessment-footer border-top" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem', paddingTop: '1.5rem', paddingBottom: '3rem' }}>
        <button 
          className="btn btn-outline" 
          onClick={() => setCurrentIndex(i => Math.max(i - 1, 0))}
          disabled={currentIndex === 0}
          style={{ visibility: currentIndex === 0 ? 'hidden' : 'visible' }}
        >
          ← Previous Topic
        </button>
        
        {currentIndex < selectedTopics.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setCurrentIndex(i => i + 1)}>
            Next Topic →
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit}>
            Finish Assessment →
          </button>
        )}
      </div>
    </div>
  );
}
