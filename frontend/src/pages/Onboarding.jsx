import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { curriculumService, studentService } from '../services/api';

export default function Onboarding() {
  const navigate = useNavigate();
  const { student, setStudent, selectedExam, onboardingData, setOnboardingData } = useStudent();
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // If no exam is selected, boot them back to exam selection
  if (!selectedExam) {
    return <Navigate to="/exams" replace />;
  }

  // Helper to update specific fields
  const updateStudentInfo = (fields) => {
    setOnboardingData(prev => ({
      ...prev,
      studentInfo: { ...prev.studentInfo, ...fields }
    }));
  };

  const handleNext = () => setStep(s => Math.min(s + 1, 4));
  const handlePrev = () => setStep(s => Math.max(s - 1, 1));

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      // 1. Create or get student
      let currentStudent = student;
      if (!currentStudent) {
        // We get email from localStorage mock if available
        const localUserStr = localStorage.getItem('examprep-user') || sessionStorage.getItem('examprep-user');
        const localUser = localUserStr ? JSON.parse(localUserStr) : null;
        
        const payload = {
          full_name: onboardingData.studentInfo.fullName,
          email: localUser?.email || null,
          college_name: onboardingData.studentInfo.college || null,
          degree: onboardingData.studentInfo.degree || null,
          graduation_year: onboardingData.studentInfo.graduationYear ? parseInt(onboardingData.studentInfo.graduationYear, 10) : null,
          selected_exam: selectedExam.name
        };
        currentStudent = await studentService.createStudent(payload);
        setStudent(currentStudent);
      }

      // 2. Save topics for each selected subject
      // Group topics by subject
      const topicsBySubject = {};
      onboardingData.selectedSubjects.forEach(sub => {
        topicsBySubject[sub.name] = onboardingData.selectedTopics
          .filter(t => t.subject_id === sub.subject_id)
          .map(t => t.name);
      });

      for (const subjectName of Object.keys(topicsBySubject)) {
        if (topicsBySubject[subjectName].length > 0) {
          await studentService.addTopics(currentStudent.id, {
            selected_subject: subjectName,
            selected_topics: topicsBySubject[subjectName]
          });
        }
      }

      // 3. Continue to assessment
      navigate('/assessment');

    } catch (err) {
      setError(err.message || 'Failed to save onboarding data.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="onboarding-page page-container" style={{ maxWidth: 800, margin: '2rem auto', padding: '0 1.5rem' }}>
      {/* Progress Indicator */}
      <div className="onboarding-progress" style={{ marginBottom: '2rem' }}>
        <p className="text-muted text-center mb-2" style={{ fontWeight: 600 }}>Step {step} of 4</p>
        <div className="progress-bar-bg" style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '999px', overflow: 'hidden' }}>
          <div 
            className="progress-bar-fill" 
            style={{ 
              height: '100%', 
              background: 'var(--primary)', 
              width: `${(step / 4) * 100}%`,
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      {error && (
        <div className="auth-alert error mb-4" style={{ padding: '1rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px' }}>
          {error}
        </div>
      )}

      {/* Step Renderers */}
      <div className="onboarding-step-content" style={{ minHeight: '400px' }}>
        {step === 1 && <Step1Info info={onboardingData.studentInfo} updateInfo={updateStudentInfo} />}
        {step === 2 && <Step2Subjects examId={selectedExam.exam_id || selectedExam.id} selected={onboardingData.selectedSubjects} setOnboardingData={setOnboardingData} />}
        {step === 3 && <Step3Topics selectedSubjects={onboardingData.selectedSubjects} selected={onboardingData.selectedTopics} setOnboardingData={setOnboardingData} />}
        {step === 4 && <Step4Review data={onboardingData} exam={selectedExam} />}

      </div>

      {/* Footer Navigation */}
      <div className="onboarding-footer border-top" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.5rem' }}>
        <button 
          className="btn btn-outline" 
          onClick={handlePrev} 
          disabled={step === 1 || isSubmitting}
          style={{ visibility: step === 1 ? 'hidden' : 'visible' }}
        >
          ← Previous
        </button>

        {step < 4 ? (
          <button 
            className="btn btn-primary" 
            onClick={handleNext}
            disabled={
              (step === 1 && !onboardingData.studentInfo.fullName) ||
              (step === 2 && onboardingData.selectedSubjects.length === 0) ||
              (step === 3 && onboardingData.selectedTopics.length === 0)
            }
          >
            Next Step →
          </button>
        ) : (
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Start Assessment →'}
          </button>
        )}
      </div>
    </div>
  );
}

// ── STEP 1: Student Information ─────────────────────────────────────────────
function Step1Info({ info, updateInfo }) {
  // Pre-fill name from mock auth if available and field is empty
  useEffect(() => {
    if (!info.fullName) {
      const localUserStr = localStorage.getItem('examprep-user') || sessionStorage.getItem('examprep-user');
      if (localUserStr) {
        try {
          const user = JSON.parse(localUserStr);
          if (user.name) updateInfo({ fullName: user.name });
        } catch(e){}
      }
    }
  }, []);

  return (
    <div className="step-container fade-in">
      <h2>Student Information</h2>
      <p className="text-muted mb-4">Let's get to know you better to personalize your learning plan.</p>
      
      <div className="form-group mb-3">
        <label className="auth-field__label">Full Name <span style={{color:'red'}}>*</span></label>
        <input 
          type="text" 
          className="auth-field__input" 
          placeholder="e.g. Jane Doe"
          value={info.fullName}
          onChange={e => updateInfo({ fullName: e.target.value })}
        />
      </div>

      <div className="form-group mb-3">
        <label className="auth-field__label">College/University Name</label>
        <input 
          type="text" 
          className="auth-field__input" 
          placeholder="e.g. State University"
          value={info.college}
          onChange={e => updateInfo({ college: e.target.value })}
        />
      </div>

      <div className="form-group mb-3" style={{ display: 'flex', gap: '1rem' }}>
        <div style={{ flex: 1 }}>
          <label className="auth-field__label">Degree</label>
          <input 
            type="text" 
            className="auth-field__input" 
            placeholder="e.g. B.Tech"
            value={info.degree}
            onChange={e => updateInfo({ degree: e.target.value })}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label className="auth-field__label">Graduation Year</label>
          <input 
            type="number" 
            className="auth-field__input" 
            placeholder="YYYY"
            value={info.graduationYear}
            onChange={e => updateInfo({ graduationYear: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

// ── STEP 2: Subject Selection ───────────────────────────────────────────────
function Step2Subjects({ examId, selected, setOnboardingData }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!examId) return;
    curriculumService.getSubjects(examId)
      .then(setSubjects)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [examId]);

  const toggleSubject = (subj) => {
    const sId = subj.subject_id || subj.id;
    const normalizedSubj = { ...subj, subject_id: sId };
    setOnboardingData(prev => {
      const exists = prev.selectedSubjects.some(s => (s.subject_id || s.id) === sId);
      let newSubjects;
      if (exists) {
        newSubjects = prev.selectedSubjects.filter(s => (s.subject_id || s.id) !== sId);
      } else {
        newSubjects = [...prev.selectedSubjects, normalizedSubj];
      }
      return { ...prev, selectedSubjects: newSubjects };
    });
  };

  return (
    <div className="step-container fade-in">
      <h2>Select Your Subjects</h2>
      <p className="text-muted mb-4">Choose the subjects you want to prepare for. Select at least one.</p>

      {loading ? (
        <div className="exam-grid">
          <div className="skeleton skeleton-button"></div>
          <div className="skeleton skeleton-button"></div>
          <div className="skeleton skeleton-button"></div>
        </div>
      ) : error ? (
        <div className="auth-alert error">{error}</div>
      ) : subjects.length === 0 ? (
        <div className="state-container empty-state text-center" style={{ padding: '2rem' }}>No subjects found.</div>
      ) : (
        <div className="exam-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {subjects.map(subj => {
            const sId = subj.subject_id || subj.id;
            const isSelected = selected.some(s => (s.subject_id || s.id) === sId);
            return (
              <div 
                key={sId} 
                className={`exam-card ${isSelected ? 'selected' : ''}`}
                style={{ padding: '1rem' }}
                onClick={() => toggleSubject(subj)}
              >
                <h4 style={{ margin: 0 }}>{subj.name}</h4>
                <p className="text-muted mt-1 mb-0" style={{ fontSize: '0.8rem' }}>{subj.topics_count || subj.topics?.length || 0} topics</p>
                {isSelected && <div className="exam-card-badge">✓</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── STEP 3: Topic Selection ─────────────────────────────────────────────────
function Step3Topics({ selectedSubjects, selected, setOnboardingData }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all(selectedSubjects.map(sub => curriculumService.getTopics(sub.subject_id || sub.id)))
      .then(results => {
        // Flatten array and attach subject_id if not present
        const allTopics = results.flatMap((topicsArr, i) => {
          const sId = selectedSubjects[i].subject_id || selectedSubjects[i].id;
          return topicsArr.map(t => {
            const tId = t.topic_id || t.id;
            return { ...t, topic_id: tId, subject_id: sId, subject_name: selectedSubjects[i].name };
          });
        });
        setTopics(allTopics);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedSubjects]);

  const filteredTopics = useMemo(() => {
    return topics.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));
  }, [topics, search]);

  const toggleTopic = (topic) => {
    const tId = topic.topic_id || topic.id;
    const normalizedTopic = { ...topic, topic_id: tId };
    setOnboardingData(prev => {
      const exists = prev.selectedTopics.some(t => (t.topic_id || t.id) === tId);
      let newTopics;
      if (exists) {
        newTopics = prev.selectedTopics.filter(t => (t.topic_id || t.id) !== tId);
      } else {
        newTopics = [...prev.selectedTopics, normalizedTopic];
      }
      return { ...prev, selectedTopics: newTopics };
    });
  };

  // Group filtered topics by subject
  const grouped = filteredTopics.reduce((acc, t) => {
    if (!acc[t.subject_name]) acc[t.subject_name] = [];
    acc[t.subject_name].push(t);
    return acc;
  }, {});

  return (
    <div className="step-container fade-in">
      <h2>Select Your Topics</h2>
      <p className="text-muted mb-3">Choose the specific topics you want to focus on. ({selected.length} selected)</p>
      
      <input 
        type="text" 
        className="auth-field__input mb-4" 
        placeholder="🔍 Search topics..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {loading ? (
        <div>
          <div className="skeleton skeleton-title" style={{ width: '30%' }}></div>
          <div className="skeleton skeleton-text"></div>
          <div className="skeleton skeleton-text"></div>
        </div>
      ) : error ? (
        <div className="auth-alert error">{error}</div>
      ) : Object.keys(grouped).length === 0 ? (
        <p className="text-muted text-center mt-4">No topics found.</p>
      ) : (
        <div className="topics-list" style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
          {Object.entries(grouped).map(([subjName, subjTopics]) => (
            <div key={subjName} className="mb-4">
              <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                {subjName}
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {subjTopics.map(topic => {
                  const tId = topic.topic_id || topic.id;
                  const isSelected = selected.some(t => (t.topic_id || t.id) === tId);
                  return (
                    <button
                      key={tId}
                      onClick={() => toggleTopic(topic)}
                      className={`topic-chip ${isSelected ? 'selected' : ''}`}
                    >
                      {topic.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ── STEP 4: Review ──────────────────────────────────────────────────────────
function Step4Review({ data, exam }) {
  return (
    <div className="step-container fade-in">
      <h2>Review & Complete</h2>
      <p className="text-muted mb-4">Please review your selections before starting the assessment.</p>

      <div className="review-card mb-3" style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px' }}>
        <h4 className="mb-2">Exam Path</h4>
        <p className="mb-0"><strong>{exam.name}</strong></p>
      </div>

      <div className="review-card mb-3" style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px' }}>
        <h4 className="mb-2">Student Info</h4>
        <p className="mb-1">Name: {data.studentInfo.fullName}</p>
        <p className="mb-1">College: {data.studentInfo.college || 'N/A'}</p>
        <p className="mb-1">Degree: {data.studentInfo.degree || 'N/A'} (Class of {data.studentInfo.graduationYear || 'N/A'})</p>
      </div>

      <div className="review-card mb-3" style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px' }}>
        <h4 className="mb-2">Selected Subjects ({data.selectedSubjects.length})</h4>
        <p className="mb-0">{data.selectedSubjects.map(s => s.name).join(', ')}</p>
      </div>

      <div className="review-card" style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px' }}>
        <h4 className="mb-2">Selected Topics ({data.selectedTopics.length})</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {data.selectedTopics.map(t => (
            <span key={t.topic_id} style={{ background: 'var(--bg-card)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem', border: '1px solid var(--border-color)' }}>
              {t.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
