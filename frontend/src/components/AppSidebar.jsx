import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { to: '/dashboard',       label: '🏠 Dashboard'      },
  { to: '/recommendations', label: '💡 Recommendations' },
  { to: '/study-plan',      label: '📅 Study Plan'      },
  { to: '/assessment',      label: '🧠 Assessment'      },
  { to: '/practice',        label: '🧪 Practice'        },
  { to: '/progress',        label: '📊 Progress'        },
  { to: '/profile',         label: '👤 Profile'         },
  { to: '/settings',        label: '⚙️ Settings'        },
];

export default function AppSidebar() {
  const { isDark, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`app-sidebar${collapsed ? ' app-sidebar--collapsed' : ''}`}>
      <div className="app-sidebar__header">
        {!collapsed && <span className="app-sidebar__brand">🎓 ExamPrep AI</span>}
        <button
          className="app-sidebar__collapse-btn"
          onClick={() => setCollapsed(c => !c)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? '▶' : '◀'}
        </button>
      </div>

      <nav className="app-sidebar__nav" aria-label="App navigation">
        <ul>
          {navItems.map(item => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                <span className="app-sidebar__icon">{item.label.split(' ')[0]}</span>
                {!collapsed && (
                  <span className="app-sidebar__label">
                    {item.label.split(' ').slice(1).join(' ')}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="app-sidebar__footer">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={isDark ? 'Switch to Light' : 'Switch to Dark'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
        {!collapsed && (
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </span>
        )}
      </div>
    </aside>
  );
}
