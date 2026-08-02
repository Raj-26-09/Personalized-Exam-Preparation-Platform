import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: '🤖',
    title: 'AI-Powered Personalisation',
    desc: 'Our engine adapts to your strengths, weaknesses, and daily study schedule for a truly tailored plan.',
  },
  {
    icon: '📊',
    title: 'Adaptive Assessments',
    desc: 'Take topic-wise assessments that get smarter with every answer you submit.',
  },
  {
    icon: '🗺️',
    title: 'Smart Study Roadmap',
    desc: 'A prioritised, prerequisite-aware roadmap built from your curriculum and assessment performance.',
  },
  {
    icon: '📅',
    title: 'Daily Study Planner',
    desc: 'Automatically scheduled sessions based on your available hours and topic complexity.',
  },
  {
    icon: '📈',
    title: 'Real-Time Progress',
    desc: 'Track streaks, completion rates, and topic mastery on your personal analytics dashboard.',
  },
  {
    icon: '📚',
    title: 'Curated Resources',
    desc: 'Video lectures, articles, and courses attached directly to every topic in your plan.',
  },
];

const exams = [
  { name: 'GATE CS',    tag: 'Engineering',  icon: '💻', desc: 'Computer Science & IT — all core topics covered.' },
  { name: 'GATE EC',    tag: 'Engineering',  icon: '📡', desc: 'Electronics & Communication Engineering.' },
  { name: 'UPSC CSE',   tag: 'Civil Services',icon: '🏛️', desc: 'Prelims + Mains preparation roadmap.' },
  { name: 'CAT',        tag: 'MBA',          icon: '📝', desc: 'Quant, VARC, and DILR structured learning.' },
  { name: 'JEE Mains',  tag: 'Engineering',  icon: '⚗️', desc: 'Physics, Chemistry, Mathematics — concept-first.' },
  { name: 'NEET',       tag: 'Medical',      icon: '🩺', desc: 'Biology, Physics, Chemistry for medical aspirants.' },
];

const reasons = [
  { icon: '🎯', title: 'Exam-Specific Content',   desc: 'Every topic, weight, and prerequisite is mapped to your target exam.' },
  { icon: '🔄', title: 'Iterative Learning',      desc: 'Revise weak areas automatically. Our engine schedules revisits.' },
  { icon: '⏱️', title: 'Save Preparation Time',   desc: 'Stop guessing what to study next. We tell you exactly.' },
  { icon: '🌐', title: 'Study Anywhere',           desc: 'Fully responsive — works on phone, tablet, or desktop.' },
];

export default function Home() {
  return (
    <div className="landing">

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="landing__hero">
        <div className="landing__hero-content">
          <span className="landing__eyebrow">✨ AI-Powered Learning</span>
          <h1 className="landing__hero-title">
            AI-Powered Exam<br />Preparation Platform
          </h1>
          <p className="landing__hero-sub">
            Personalized learning powered by AI to help you prepare smarter —
            not harder. Adaptive assessments, smart roadmaps, and real-time
            progress tracking built for serious exam aspirants.
          </p>
          <div className="landing__hero-actions">
            <Link to="/register" className="btn btn-primary landing__hero-cta">
              Get Started →
            </Link>
            <Link to="/exams" className="btn btn-outline landing__hero-cta">
              Explore Exams
            </Link>
          </div>
          <div className="landing__hero-stats">
            <div className="landing__stat"><strong>10+</strong><span>Exams Supported</span></div>
            <div className="landing__stat"><strong>500+</strong><span>Curated Topics</span></div>
            <div className="landing__stat"><strong>AI</strong><span>Adaptive Engine</span></div>
          </div>
        </div>
        <div className="landing__hero-visual" aria-hidden="true">
          <div className="hero-card">
            <div className="hero-card__header">
              <span className="badge badge-success">Assessment Complete</span>
            </div>
            <div className="hero-card__body">
              <p className="hero-card__label">Your Category</p>
              <p className="hero-card__value">Intermediate 🎯</p>
            </div>
            <div className="hero-card__progress">
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>OS Concepts</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>72%</span>
              </div>
              <div className="progress-bar-wrapper">
                <div className="progress-bar-fill" style={{ width: '72%' }}></div>
              </div>
            </div>
            <div className="hero-card__progress">
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Data Structures</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>55%</span>
              </div>
              <div className="progress-bar-wrapper">
                <div className="progress-bar-fill warning" style={{ width: '55%' }}></div>
              </div>
            </div>
            <div className="hero-card__progress">
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Algorithms</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>88%</span>
              </div>
              <div className="progress-bar-wrapper">
                <div className="progress-bar-fill success" style={{ width: '88%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────── */}
      <section className="landing__section landing__section--alt">
        <div className="landing__section-inner">
          <div className="landing__section-header">
            <h2>Everything You Need to Crack Your Exam</h2>
            <p>One platform — adaptive AI, structured curriculum, and daily planning.</p>
          </div>
          <div className="landing__feature-grid">
            {features.map(f => (
              <div key={f.title} className="landing__feature-card card">
                <div className="landing__feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Supported Exams ──────────────────────────────── */}
      <section className="landing__section" id="exams">
        <div className="landing__section-inner">
          <div className="landing__section-header">
            <h2>Supported Exams</h2>
            <p>Choose your exam and let us build a roadmap tailored just for you.</p>
          </div>
          <div className="landing__exam-grid">
            {exams.map(e => (
              <div key={e.name} className="landing__exam-card card">
                <div className="landing__exam-icon">{e.icon}</div>
                <span className="badge badge-primary">{e.tag}</span>
                <h3>{e.name}</h3>
                <p>{e.desc}</p>
                <Link to="/register" className="btn btn-outline" style={{ marginTop: 'auto' }}>
                  Start Prep →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Us ───────────────────────────────────────── */}
      <section className="landing__section landing__section--alt">
        <div className="landing__section-inner">
          <div className="landing__section-header">
            <h2>Why Choose ExamPrep AI?</h2>
            <p>Built by exam experts and powered by intelligent automation.</p>
          </div>
          <div className="landing__reasons-grid">
            {reasons.map(r => (
              <div key={r.title} className="landing__reason">
                <div className="landing__reason-icon">{r.icon}</div>
                <div>
                  <h4>{r.title}</h4>
                  <p>{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────── */}
      <section className="landing__cta-banner">
        <div className="landing__section-inner">
          <h2>Ready to Study Smarter?</h2>
          <p>Join thousands of aspirants already using AI-powered preparation.</p>
          <Link to="/register" className="btn btn-primary landing__hero-cta">
            Create Free Account →
          </Link>
        </div>
      </section>

    </div>
  );
}
