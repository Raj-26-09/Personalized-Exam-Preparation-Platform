import React from 'react';
import { createBrowserRouter } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AppLayout from '../layouts/AppLayout';

// Public pages (no sidebar)
const Home = React.lazy(() => import('../pages/Home'));
const About = React.lazy(() => import('../pages/About'));
const Register = React.lazy(() => import('../pages/Register'));
const Login = React.lazy(() => import('../pages/Login'));
const ExamSelection = React.lazy(() => import('../pages/ExamSelection'));
const Onboarding = React.lazy(() => import('../pages/Onboarding'));
const NotFound = React.lazy(() => import('../pages/NotFound'));

// App pages (with sidebar, post-onboarding)
const Dashboard = React.lazy(() => import('../pages/Dashboard'));
const Recommendations = React.lazy(() => import('../pages/Recommendations'));
const StudyPlan = React.lazy(() => import('../pages/StudyPlan'));
const Practice = React.lazy(() => import('../pages/Practice'));
const ProgressDashboard = React.lazy(() => import('../pages/ProgressDashboard'));
const Profile = React.lazy(() => import('../pages/Profile'));
const Settings = React.lazy(() => import('../pages/Settings'));

// Assessment (LLM Chat)
const Assessment = React.lazy(() => import('../pages/Assessment'));
const Category = React.lazy(() => import('../pages/Category'));

// Loading Fallback
const Fallback = () => (
  <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
    <div className="skeleton" style={{ width: '50px', height: '50px', borderRadius: '50%' }}></div>
  </div>
);

const router = createBrowserRouter([
  // ── Public routes — navbar only, no sidebar ──────────────
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true,           element: <React.Suspense fallback={<Fallback />}><Home /></React.Suspense> },
      { path: 'about',         element: <React.Suspense fallback={<Fallback />}><About /></React.Suspense> },
      { path: 'register',      element: <React.Suspense fallback={<Fallback />}><Register /></React.Suspense> },
      { path: 'login',         element: <React.Suspense fallback={<Fallback />}><Login /></React.Suspense> },
      { path: 'exams',         element: <React.Suspense fallback={<Fallback />}><ExamSelection /></React.Suspense> },
      { path: 'onboarding',    element: <React.Suspense fallback={<Fallback />}><Onboarding /></React.Suspense> },
      { path: 'assessment',    element: <React.Suspense fallback={<Fallback />}><Assessment /></React.Suspense> },
      { path: 'category',      element: <React.Suspense fallback={<Fallback />}><Category /></React.Suspense> },
      { path: '*',             element: <React.Suspense fallback={<Fallback />}><NotFound /></React.Suspense> },
    ],
  },

  // ── App routes — sidebar only (post-onboarding) ──────────
  {
    path: '/dashboard',
    element: <AppLayout />,
    children: [
      { index: true, element: <React.Suspense fallback={<Fallback />}><Dashboard /></React.Suspense> },
    ],
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { path: 'recommendations', element: <React.Suspense fallback={<Fallback />}><Recommendations /></React.Suspense> },
      { path: 'study-plan',      element: <React.Suspense fallback={<Fallback />}><StudyPlan /></React.Suspense> },
      { path: 'practice',        element: <React.Suspense fallback={<Fallback />}><Practice /></React.Suspense> },
      { path: 'progress',        element: <React.Suspense fallback={<Fallback />}><ProgressDashboard /></React.Suspense> },
      { path: 'profile',         element: <React.Suspense fallback={<Fallback />}><Profile /></React.Suspense> },
      { path: 'settings',        element: <React.Suspense fallback={<Fallback />}><Settings /></React.Suspense> },
      { path: 'assessment',      element: <React.Suspense fallback={<Fallback />}><Assessment /></React.Suspense> },
    ],
  },
]);

export default router;
