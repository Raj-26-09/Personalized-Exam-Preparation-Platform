import React, { useMemo } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';

export default function Category() {
  const location = useLocation();
  const { student, onboardingData, assessmentResponses, prepCategory } = useStudent();
  
  const result = location.state?.result || {
    category: prepCategory || 'INTERMEDIATE',
    label: `${prepCategory || 'Intermediate'} Prep Path`,
    description: 'Calculated baseline prep path based on student context and curriculum topics.'
  };
  const selectedTopics = onboardingData?.selectedTopics || [];

  // Derive insights from the detailed assessment responses stored in Context
  const { 
    confidentTopics, 
    weakTopics, 
    avgConfidence, 
    suggestedPace 
  } = useMemo(() => {
    const confident = [];
    const weak = [];
    let totalConf = 0;
    
    selectedTopics.forEach((topic) => {
      const topicId = typeof topic === 'object' ? (topic.topic_id || topic.id) : topic;
      const topicName = typeof topic === 'object' ? (topic.name || topic.title) : String(topic);
      const resp = assessmentResponses?.[topicId];
      if (resp) {
        totalConf += resp.confidence || 3;
        if (resp.confidence >= 4) confident.push(topicName);
        else if (resp.confidence <= 2 || resp.difficultConcepts?.length > 0) weak.push(topicName);
      }
    });

    const avg = selectedTopics.length > 0 ? (totalConf / selectedTopics.length).toFixed(1) : 0;
    
    let pace = 'Moderate';
    const numAvg = parseFloat(avg);
    if (numAvg >= 4) pace = 'Accelerated (Focus on mock tests)';
    else if (numAvg <= 2) pace = 'Foundational (Take your time with concepts)';

    // If both arrays end up empty due to edge cases, push fallback based on confidence
    if (confident.length === 0 && numAvg >= 3 && selectedTopics[0]) {
      const first = selectedTopics[0];
      confident.push(typeof first === 'object' ? (first.name || first.title) : String(first));
    }
    if (weak.length === 0 && numAvg < 4 && selectedTopics[selectedTopics.length - 1]) {
      const last = selectedTopics[selectedTopics.length - 1];
      weak.push(typeof last === 'object' ? (last.name || last.title) : String(last));
    }

    return { confidentTopics: confident, weakTopics: weak, avgConfidence: avg, suggestedPace: pace };
  }, [selectedTopics, assessmentResponses]);

  // AI Insights generator
  const aiInsights = useMemo(() => {
    const insights = [];
    if (confidentTopics.length > 0) {
      insights.push(`You already have a solid understanding of ${confidentTopics.slice(0, 2).join(' and ')}.`);
    }
    if (weakTopics.length > 0) {
      insights.push(`Strengthening ${weakTopics[0]} will significantly improve your preparation.`);
    }
    insights.push("Focus on prerequisite topics before jumping into advanced concepts.");
    return insights;
  }, [confidentTopics, weakTopics]);

  return (
    <div className="category-page page-container" style={{ maxWidth: 900, margin: '2rem auto', padding: '0 1.5rem' }}>
      
      {/* Header Profile & Category */}
      <div className="text-center mb-5 fade-in">
        <div className="ai-illustration" style={{ 
          width: 120, height: 120, margin: '0 auto 1.5rem', 
          background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 10px 25px rgba(59, 130, 246, 0.3)'
        }}>
          <span style={{ fontSize: '4rem' }}>🧠</span>
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Your Preparation Category</h1>
        <div style={{ display: 'inline-block', padding: '0.5rem 2rem', background: 'var(--bg-secondary)', borderRadius: '999px', marginTop: '1rem', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>
            {result.category}
          </span>
        </div>
        <p className="text-muted mt-3 max-w-md mx-auto">
          Based on your familiarity, practice history, and confidence levels, our AI has calibrated your learning path.
        </p>
      </div>

      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        
        {/* Summary Card */}
        <div className="card" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h3 className="mb-4" style={{ color: 'var(--primary)' }}>Assessment Summary</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '2' }}>
            <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="text-muted">Topics Selected</span>
              <strong>{selectedTopics.length}</strong>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="text-muted">Confident In</span>
              <strong>{confidentTopics.length} topics</strong>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="text-muted">Needs Attention</span>
              <strong>{weakTopics.length} topics</strong>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
              <span className="text-muted">Avg Confidence</span>
              <strong>{avgConfidence} / 5</strong>
            </li>
            <li style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
              <span className="text-muted">Suggested Pace</span>
              <strong style={{ textAlign: 'right', maxWidth: '60%' }}>{suggestedPace}</strong>
            </li>
          </ul>
        </div>

        {/* AI Insights Card */}
        <div className="card" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h3 className="mb-4" style={{ color: 'var(--primary)' }}>AI Insights</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {aiInsights.map((insight, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem' }}>💡</span>
                <p style={{ margin: 0, fontSize: '0.95rem' }}>{insight}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strengths & Focus Areas */}
      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div style={{ padding: '1.5rem', background: 'rgba(34, 197, 94, 0.05)', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
          <h4 className="mb-3" style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.2rem' }}>✓</span> Your Strengths
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {confidentTopics.length > 0 ? confidentTopics.map(t => (
              <span key={t} style={{ background: 'var(--bg-card)', padding: '4px 12px', borderRadius: '999px', fontSize: '0.9rem', border: '1px solid var(--border-color)' }}>
                {t}
              </span>
            )) : <span className="text-muted">Keep practicing to build your strengths.</span>}
          </div>
        </div>

        <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <h4 className="mb-3" style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.2rem' }}>🎯</span> Focus Areas
          </h4>
          <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--text-main)', fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {weakTopics.length > 0 ? weakTopics.map(t => (
              <li key={t}>{t}</li>
            )) : <li className="text-muted">You're doing great! Keep up the balanced pace.</li>}
          </ul>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="text-center border-top pt-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
        <Link to="/recommendations" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '8px' }}>
          View Personalized Recommendations →
        </Link>
        <Link to="/assessment" className="btn btn-outline" style={{ border: 'none' }}>
          Retake Assessment
        </Link>
      </div>

    </div>
  );
}
