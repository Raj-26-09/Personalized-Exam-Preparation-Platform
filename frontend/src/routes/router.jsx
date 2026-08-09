import React from 'react';
import { createBrowserRouter } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AppLayout from '../layouts/AppLayout';

// Public pages
const Home = React.lazy(() => import('../pages/Home'));
const About = React.lazy(() => import('../pages/About'));
const Register = React.lazy(() => import('../pages/Register'));
const Login = React.lazy(() => import('../pages/Login'));
const ExamSelection = React.lazy(() => import('../pages/ExamSelection'));
const Onboarding = React.lazy(() => import('../pages/Onboarding'));

// App pages
const Dashboard = React.lazy(() => import('../pages/Dashboard'));
const Roadmap = React.lazy(() => import('../pages/Roadmap'));
const Practice = React.lazy(() => import('../pages/Practice'));
const StudyPlan = React.lazy(() => import('../pages/StudyPlan'));
const ProgressDashboard = React.lazy(() => import('../pages/ProgressDashboard'));
const Analytics = React.lazy(() => import('../pages/Analytics'));
const Resources = React.lazy(() => import('../pages/Resources'));
const Profile = React.lazy(() => import('../pages/Profile'));
const Settings = React.lazy(() => import('../pages/Settings'));
const NotFound = React.lazy(() => import('../pages/NotFound'));

// Loading Fallback Spinner
const Fallback = () => (
  <div className="flex justify-center items-center h-64">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
  </div>
);

const router = createBrowserRouter([
  // ── Public Routes (Navbar & Footer layout) ─────────────────
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true,           element: <React.Suspense fallback={<Fallback />}><Home /></React.Suspense> },
      { path: 'about',         element: <React.Suspense fallback={<Fallback />}><About /></React.Suspense> },
      { path: 'register',      element: <React.Suspense fallback={<Fallback />}><Register /></React.Suspense> },
      { path: 'login',         element: <React.Suspense fallback={<Fallback />}><Login /></React.Suspense> },
      { path: 'exams',         element: <React.Suspense fallback={<Fallback />}><ExamSelection /></React.Suspense> },
      { path: 'exam-selection',element: <React.Suspense fallback={<Fallback />}><ExamSelection /></React.Suspense> },
      { path: 'onboarding',    element: <React.Suspense fallback={<Fallback />}><Onboarding /></React.Suspense> },
      { path: 'onboarding/*',  element: <React.Suspense fallback={<Fallback />}><Onboarding /></React.Suspense> },
      { path: '*',             element: <React.Suspense fallback={<Fallback />}><NotFound /></React.Suspense> },
    ],
  },

  // ── App Core Routes (Sidebar & Header layout) ──────────────
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { path: 'dashboard',       element: <React.Suspense fallback={<Fallback />}><Dashboard /></React.Suspense> },
      { path: 'roadmap',         element: <React.Suspense fallback={<Fallback />}><Roadmap /></React.Suspense> },
      { path: 'practice',        element: <React.Suspense fallback={<Fallback />}><Practice /></React.Suspense> },
      { path: 'planner',         element: <React.Suspense fallback={<Fallback />}><StudyPlan /></React.Suspense> },
      { path: 'study-plan',      element: <React.Suspense fallback={<Fallback />}><StudyPlan /></React.Suspense> },
      { path: 'progress',        element: <React.Suspense fallback={<Fallback />}><ProgressDashboard /></React.Suspense> },
      { path: 'analytics',       element: <React.Suspense fallback={<Fallback />}><Analytics /></React.Suspense> },
      { path: 'resources',       element: <React.Suspense fallback={<Fallback />}><Resources /></React.Suspense> },
      { path: 'profile',         element: <React.Suspense fallback={<Fallback />}><Profile /></React.Suspense> },
      { path: 'settings',        element: <React.Suspense fallback={<Fallback />}><Settings /></React.Suspense> },
    ],
  },
]);

export default router;
