import React from 'react';
import { Link } from 'react-router-dom';
import DotField from '../components/DotField';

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

      {/* ── Hero section with DotField interactive canvas ─────────── */}
      <div style={{ width: '100%', minHeight: '620px', position: 'relative', overflow: 'hidden', background: '#0F0D15' }}>
        <DotField
          dotRadius={2.5}
          dotSpacing={16}
          bulgeStrength={80}
          glowRadius={220}
          sparkle={false}
          waveAmplitude={0}
          cursorRadius={500}
          cursorForce={0.15}
          bulgeOnly
          gradientFrom="rgba(192, 132, 252, 0.95)"
          gradientTo="rgba(233, 213, 255, 0.85)"
          glowColor="#9333EA"
        />

        <section className="landing__hero" style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '6rem 2rem 5rem' }}>
          <div className="landing__hero-content" style={{ maxWidth: '840px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <span className="landing__eyebrow" style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#E9D5FF', border: '1px solid rgba(168, 85, 247, 0.4)', marginBottom: '1.25rem' }}>
              ✨ AI-Powered Learning
            </span>
            <h1 className="landing__hero-title" style={{ color: '#FFFFFF', textShadow: '0 2px 25px rgba(147, 51, 234, 0.4)', fontSize: '3.25rem', lineHeight: '1.2', marginBottom: '1.25rem' }}>
              AI-Powered Exam<br />Preparation Platform
            </h1>
            <p className="landing__hero-sub" style={{ color: 'rgba(255, 255, 255, 0.85)', maxWidth: '640px', margin: '0 auto 2rem', fontSize: '1.15rem', lineHeight: '1.6' }}>
              Personalized learning powered by AI to help you prepare smarter —
              not harder. Adaptive assessments, smart roadmaps, and real-time
              progress tracking built for serious exam aspirants.
            </p>
            <div className="landing__hero-actions" style={{ display: 'flex', justifyContent: 'center', gap: '1rem', width: '100%', marginBottom: '3rem' }}>
              <Link to="/register" className="btn btn-primary landing__hero-cta" style={{ boxShadow: '0 4px 25px rgba(168, 85, 247, 0.5)', padding: '0.85rem 2rem', fontSize: '1.05rem' }}>
                Get Started →
              </Link>
              <Link to="/exams" className="btn btn-outline landing__hero-cta" style={{ color: '#FFFFFF', borderColor: 'rgba(255, 255, 255, 0.3)', background: 'rgba(255, 255, 255, 0.08)', padding: '0.85rem 2rem', fontSize: '1.05rem' }}>
                Explore Exams
              </Link>
            </div>
            <div className="landing__hero-stats" style={{ display: 'flex', justifyContent: 'center', gap: '3rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '2rem', width: '100%', maxWidth: '600px' }}>
              <div className="landing__stat"><strong style={{ color: '#FFFFFF', fontSize: '1.75rem' }}>10+</strong><span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem' }}>Exams Supported</span></div>
              <div className="landing__stat"><strong style={{ color: '#FFFFFF', fontSize: '1.75rem' }}>500+</strong><span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem' }}>Curated Topics</span></div>
              <div className="landing__stat"><strong style={{ color: '#FFFFFF', fontSize: '1.75rem' }}>AI</strong><span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem' }}>Adaptive Engine</span></div>
            </div>
          </div>
        </section>
      </div>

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
