import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
];

export default function PublicNavbar() {
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="pub-navbar">
      <div className="pub-navbar__inner">
        {/* Brand */}
        <Link to="/" className="pub-navbar__brand">
          🎓 ExamPrep <span>AI</span>
        </Link>

        {/* Desktop links */}
        <nav className="pub-navbar__links" aria-label="Main navigation">
          {navLinks.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => isActive ? 'active' : ''}
              end
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="pub-navbar__actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          <Link to="/register" className="btn btn-primary pub-navbar__cta">
            Register / Login
          </Link>

          {/* Mobile hamburger */}
          <button
            className="pub-navbar__hamburger"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="pub-navbar__mobile-menu">
          {navLinks.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => isActive ? 'active' : ''}
              end
            >
              {l.label}
            </NavLink>
          ))}
          <Link to="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
            Register / Login
          </Link>
        </div>
      )}
    </header>
  );
}
