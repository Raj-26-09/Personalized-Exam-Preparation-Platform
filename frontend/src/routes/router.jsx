import React from 'react';
import { createBrowserRouter, useRouteError, Navigate } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AppLayout from '../layouts/AppLayout';
import AdminLayout from '../layouts/AdminLayout';
import AdminRoute from './AdminRoute';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton';

// Public pages
const Home = React.lazy(() => import('../pages/Home'));
const About = React.lazy(() => import('../pages/About'));
const Register = React.lazy(() => import('../pages/Register'));
const Login = React.lazy(() => import('../pages/Login'));
const ExamSelection = React.lazy(() => import('../pages/ExamSelection'));
const Onboarding = React.lazy(() => import('../pages/Onboarding'));

// Admin pages
const AdminDashboard = React.lazy(() => import('../pages/admin/AdminDashboard'));
const AdminStudents = React.lazy(() => import('../pages/admin/AdminStudents'));
const AdminStudentDetail = React.lazy(() => import('../pages/admin/AdminStudentDetail'));
const AdminAnalytics = React.lazy(() => import('../pages/admin/AdminAnalytics'));
const AdminContent = React.lazy(() => import('../pages/admin/AdminContent'));
const AdminResources = React.lazy(() => import('../pages/admin/AdminResources'));
const AdminActivity = React.lazy(() => import('../pages/admin/AdminActivity'));
const AdminSettings = React.lazy(() => import('../pages/admin/AdminSettings'));

// App pages
const Dashboard = React.lazy(() => import('../pages/Dashboard'));
const Roadmap = React.lazy(() => import('../pages/Roadmap'));
const Practice = React.lazy(() => import('../pages/Practice'));
const Analytics = React.lazy(() => import('../pages/Analytics'));
const Resources = React.lazy(() => import('../pages/Resources'));
const Profile = React.lazy(() => import('../pages/Profile'));
const Assessment = React.lazy(() => import('../pages/Assessment'));
const Recommendations = React.lazy(() => import('../pages/Recommendations'));
const Category = React.lazy(() => import('../pages/Category'));
const NotFound = React.lazy(() => import('../pages/NotFound'));

// Loading Fallback Spinner
const Fallback = () => (
  <div className="flex justify-center items-center h-64">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
  </div>
);

const RootErrorElement = () => {
  const error = useRouteError();
  console.error("Router Caught Error:", error);
  const errorMessage = error?.message || error?.statusText || (typeof error === 'string' ? error : 'An unexpected error occurred while loading this page.');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
      <div className="max-w-md w-full text-center space-y-4 p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Something went wrong</h2>
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium leading-relaxed bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900/40">
          {errorMessage}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-md"
          >
            Reload Page
          </button>
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

const router = createBrowserRouter([
  // ── Public Routes (Navbar & Footer layout) ─────────────────
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <RootErrorElement />,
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
    errorElement: <RootErrorElement />,
    children: [
      { path: 'dashboard',       element: <React.Suspense fallback={<DashboardSkeleton />}><Dashboard /></React.Suspense> },
      { path: 'roadmap',         element: <React.Suspense fallback={<Fallback />}><Roadmap /></React.Suspense> },
      { path: 'practice',        element: <React.Suspense fallback={<Fallback />}><Practice /></React.Suspense> },
      { path: 'planner',         element: <Navigate to="/roadmap" replace /> },
      { path: 'study-plan',      element: <Navigate to="/roadmap" replace /> },
      { path: 'progress',        element: <Navigate to="/analytics?tab=syllabus" replace /> },
      { path: 'analytics',       element: <React.Suspense fallback={<Fallback />}><Analytics /></React.Suspense> },
      { path: 'resources',       element: <React.Suspense fallback={<Fallback />}><Resources /></React.Suspense> },
      { path: 'profile',         element: <React.Suspense fallback={<Fallback />}><Profile /></React.Suspense> },
      { path: 'settings',        element: <Navigate to="/profile" replace /> },
      { path: 'assessment',      element: <React.Suspense fallback={<Fallback />}><Assessment /></React.Suspense> },
      { path: 'recommendations', element: <React.Suspense fallback={<Fallback />}><Recommendations /></React.Suspense> },
      { path: 'category',        element: <React.Suspense fallback={<Fallback />}><Category /></React.Suspense> },
      { path: '*',               element: <React.Suspense fallback={<Fallback />}><NotFound /></React.Suspense> },
    ],
  },

  // ── Admin Routes (Protected by AdminRoute & AdminLayout) ──
  {
    path: '/admin',
    element: <AdminRoute />,
    errorElement: <RootErrorElement />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/dashboard" replace /> },
          { path: 'dashboard', element: <React.Suspense fallback={<Fallback />}><AdminDashboard /></React.Suspense> },
          { path: 'students', element: <React.Suspense fallback={<Fallback />}><AdminStudents /></React.Suspense> },
          { path: 'students/:id', element: <React.Suspense fallback={<Fallback />}><AdminStudentDetail /></React.Suspense> },
          { path: 'analytics', element: <React.Suspense fallback={<Fallback />}><AdminAnalytics /></React.Suspense> },
          { path: 'content', element: <React.Suspense fallback={<Fallback />}><AdminContent /></React.Suspense> },
          { path: 'resources', element: <React.Suspense fallback={<Fallback />}><AdminResources /></React.Suspense> },
          { path: 'activity', element: <React.Suspense fallback={<Fallback />}><AdminActivity /></React.Suspense> },
          { path: 'settings', element: <React.Suspense fallback={<Fallback />}><AdminSettings /></React.Suspense> },
          { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
        ]
      }
    ]
  },
]);

export default router;
