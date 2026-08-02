import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { curriculumService } from '../services/api';
import { useStudent } from '../context/StudentContext';
import '../styles/index.css'; // Assuming styles are added here or inline

export default function ExamSelection() {
  const navigate = useNavigate();
  const { selectedExam, setSelectedExam } = useStudent();
  
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchExams = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await curriculumService.getExams();
      setExams(data);
    } catch (err) {
      setError(err.message || 'Failed to load exams.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleSelect = (exam) => {
    setSelectedExam(exam);
  };

  const handleContinue = () => {
    if (selectedExam) {
      navigate('/onboarding');
    }
  };

  return (
    <div className="exam-selection-page page-container" style={{ maxWidth: 1000, margin: '3rem auto', padding: '0 1.5rem' }}>
      <header className="page-header text-center" style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Choose Your Path</h1>
        <p className="text-muted" style={{ fontSize: '1.1rem', maxWidth: 600, margin: '0 auto' }}>
          Select the exam you are preparing for. Our AI will build a personalized curriculum and roadmap tailored just for you.
        </p>
      </header>

      {/* States */}
      {loading ? (
        <div className="exam-grid">
          {[1, 2, 3].map(i => (
            <div key={i} className="exam-card skeleton-card">
              <div className="skeleton skeleton-title"></div>
              <div className="skeleton skeleton-text"></div>
              <div className="skeleton skeleton-text short"></div>
              <div className="skeleton skeleton-button"></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="state-container error-state text-center">
          <div className="state-icon">⚠️</div>
          <h2>Oops! Something went wrong.</h2>
          <p className="text-muted mb-4">{error}</p>
          <button className="btn btn-primary" onClick={fetchExams}>
            Retry
          </button>
        </div>
      ) : exams.length === 0 ? (
        <div className="state-container empty-state text-center">
          <div className="state-icon" style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
          <h2>No Exams Available</h2>
          <p className="text-muted">We couldn't find any exams in the system right now. Please check back later.</p>
        </div>
      ) : (
        <div className="exam-grid">
          {exams.map((exam) => {
            const eId = exam.exam_id || exam.id;
            const currentSelectedId = selectedExam?.exam_id || selectedExam?.id;
            const isSelected = currentSelectedId === eId;
            return (
              <div 
                key={eId} 
                className={`exam-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect({ ...exam, exam_id: eId })}
              >

                {isSelected && <div className="exam-card-badge">Selected</div>}
                
                <h3 className="exam-card-title">{exam.name}</h3>
                <p className="exam-card-desc">{exam.description || 'Comprehensive preparation curriculum.'}</p>
                
                <div className="exam-card-meta">
                  <span className="meta-item">
                    📚 {exam.subjects_count || exam.subjects?.length || 0} Subjects
                  </span>
                  <span className="meta-item">
                    ⚡ {exam.difficulty_level || 'Adaptive'}
                  </span>
                </div>
                
                <button 
                  className={`btn ${isSelected ? 'btn-primary' : 'btn-outline'} w-100 mt-3`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(exam);
                  }}
                >
                  {isSelected ? 'Selected' : 'Select Exam'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Action */}
      {!loading && !error && exams.length > 0 && (
        <div className="exam-selection-footer text-center mt-5 pt-4 border-top">
          <button 
            className="btn btn-primary btn-lg" 
            onClick={handleContinue} 
            disabled={!selectedExam}
            style={{ padding: '0.75rem 3rem', fontSize: '1.1rem' }}
          >
            Continue to Onboarding →
          </button>
        </div>
      )}
    </div>
  );
}
