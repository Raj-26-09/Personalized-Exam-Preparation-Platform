import React from 'react';
import authIllustration from '../../assets/auth_illustration.png';

/**
 * AuthCard — Split-layout wrapper for auth pages.
 *
 * Left panel:  illustration + motivational text
 * Right panel: the form (children)
 *
 * Props:
 *  - title       — Form heading
 *  - subtitle    — Short description below heading
 *  - children    — Form content
 *  - footer      — Bottom links (e.g. "Already have an account?")
 */
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="auth-split">
      {/* ── Left: Illustration Panel ─────────────────────── */}
      <div className="auth-split__left">
        <div className="auth-split__left-content">
          <div className="auth-split__brand">🎓 Exam Preparation Platform</div>
          <img
            src={authIllustration}
            alt="Student studying with AI"
            className="auth-split__illustration"
          />
          <h2 className="auth-split__tagline">
            Study Smarter,<br />Not Harder.
          </h2>
          <p className="auth-split__blurb">
            Join thousands of aspirants using AI-powered adaptive assessments,
            personalised roadmaps, and real-time progress tracking.
          </p>
        </div>
      </div>

      {/* ── Right: Form Panel ────────────────────────────── */}
      <div className="auth-split__right">
        <div className="auth-card">
          {title && <h1 className="auth-card__title">{title}</h1>}
          {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
          <div className="auth-card__body">{children}</div>
          {footer && <div className="auth-card__footer">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
