import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { GraduationCap, ArrowLeft, Loader2, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import Aurora from '../components/react-bits/Aurora';
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser, loginWithGoogle, addToast } = useStudent();
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const from = location.state?.from?.pathname;

  const getRedirectPath = (user) => {
    if (user?.role === 'admin') {
      return '/admin/dashboard';
    }
    if (from && from !== '/login') {
      return from;
    }
    if (user?.selected_exam) {
      return '/dashboard';
    }
    return '/exams';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser(email, password);
      navigate(getRedirectPath(res?.user));
    } catch (err) {
      // Error toast handled inside loginUser
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      addToast('No Google credential received.', 'error');
      return;
    }
    setGoogleLoading(true);
    try {
      const res = await loginWithGoogle(credentialResponse.credential);
      navigate(getRedirectPath(res?.user));
    } catch (err) {
      // Error toast handled inside loginWithGoogle
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    addToast('Google Sign-In was cancelled or failed.', 'error');
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center relative overflow-hidden py-10 px-4">
      {/* React Bits Aurora WebGL Animation flowing vertically down */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-80">
        <Aurora
          colorStops={["#0b8e6c", "#64c4e3", "#d9885b"]}
          blend={0.6}
          amplitude={1.2}
          speed={0.8}
        />
      </div>

      {/* Ambient background glows */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] bg-gradient-to-br from-[#245F73]/25 via-[#1d3a47]/15 to-[#733E24]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-4 relative z-10">
        {/* Top Back to Home navigation */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#BBBDBC] hover:text-[#F2F0EF] transition-colors py-1.5 px-3.5 rounded-full bg-[#0e1921]/80 border border-[#1d3a47]/90 backdrop-blur-md hover:bg-[#142936]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <span className="text-[11px] font-mono text-[#869ab8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#64c4e3]" /> Secure Login
          </span>
        </div>

        {/* Spacious Centered Auth Card */}
        <div className="w-full bg-[#0e1921]/95 backdrop-blur-2xl rounded-3xl border border-[#1d3a47]/90 p-8 sm:p-10 shadow-2xl shadow-black/80 flex flex-col">
          {/* Circular Brand Icon */}
          <div className="flex flex-col items-center text-center mb-6">
            <Link to="/" className="group mb-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#245F73] to-[#143947] border border-[#3892ad]/50 flex items-center justify-center text-[#F2F0EF] shadow-lg shadow-[#245F73]/25 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-7 h-7 text-[#F2F0EF]" />
              </div>
            </Link>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F2F0EF] tracking-tight">
              Welcome Back
            </h1>
            <p className="text-xs sm:text-sm text-[#BBBDBC] mt-1">
              Sign in to continue your personalized exam preparation
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            {/* Quick Demo Fill Buttons */}
            <div className="flex items-center justify-between text-xs py-1 px-1">
              <span className="text-[11px] font-medium text-[#869ab8]">Demo Accounts:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setEmail('demo@example.com'); setPassword('demo123'); }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                    email === 'demo@example.com'
                      ? 'bg-[#245F73] text-[#F2F0EF] border-[#3892ad]'
                      : 'bg-[#14232e] text-[#869ab8] hover:text-[#F2F0EF] border-[#1d3a47]'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => { setEmail('admin@example.com'); setPassword('admin123'); }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                    email === 'admin@example.com'
                      ? 'bg-[#245F73] text-[#F2F0EF] border-[#3892ad]'
                      : 'bg-[#14232e] text-amber-400/90 hover:text-amber-300 border-[#1d3a47]'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            {/* Email Field with explicit label */}
            <div className="space-y-1.5 text-left">
              <label htmlFor="login-email" className="block text-xs font-bold text-[#BBBDBC] uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#869ab8] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] placeholder-[#536b78] focus:outline-none focus:border-[#3892ad] focus:ring-1 focus:ring-[#3892ad]/50 transition-all text-sm"
                />
              </div>
            </div>

            {/* Password Field with explicit label & visibility toggle */}
            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-bold text-[#BBBDBC] uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#869ab8] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] placeholder-[#536b78] focus:outline-none focus:border-[#3892ad] focus:ring-1 focus:ring-[#3892ad]/50 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-[#869ab8] hover:text-[#F2F0EF] transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Primary Sign In button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full mt-3 py-3.5 px-4 rounded-xl font-bold bg-gradient-to-r from-[#245F73] via-[#2c748c] to-[#1d5062] hover:brightness-110 text-[#F2F0EF] border border-[#3892ad]/40 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#245F73]/30 active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#F2F0EF]" />
              ) : (
                <span>Sign in to Account</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#1d3a47]" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#869ab8]">or continue with</span>
            <div className="flex-1 h-px bg-[#1d3a47]" />
          </div>

          {/* Real Google Sign In button */}
          <div className="w-full flex justify-center">
            {googleClientId ? (
              <div className="w-full flex justify-center py-1">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  text="continue_with"
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  width="360"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToast('Please configure VITE_GOOGLE_CLIENT_ID in your .env file.', 'warning')}
                className="w-full py-3 px-4 rounded-xl font-semibold bg-[#14232e] hover:bg-[#1c303f] text-[#F2F0EF] border border-[#1d3a47] hover:border-[#3892ad]/60 transition-all text-sm flex items-center justify-center gap-3 cursor-pointer shadow-md active:scale-[0.99]"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            )}
          </div>

          {/* Footer link */}
          <p className="text-xs text-[#869ab8] mt-6 text-center">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#64c4e3] font-bold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
