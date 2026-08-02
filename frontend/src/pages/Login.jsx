import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthCard, FormInput, PasswordInput, PrimaryButton } from '../components/auth';

/* ── Mock users — replace with API call later ────────────────── */
const MOCK_USERS = [
  { email: 'demo@examprep.ai', password: 'Demo1234' },
];

const validate = (f) => {
  const errs = {};
  if (!f.email.trim()) errs.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errs.email = 'Enter a valid email address.';

  if (!f.password) errs.password = 'Password is required.';
  return errs;
};

/* ── Component ───────────────────────────────────────────────── */
export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (authError) setAuthError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    // ── Mock authentication (replace with real API later) ──
    await new Promise((r) => setTimeout(r, 1000));

    // Accept any valid-looking email/password OR the demo user
    const isDemo = MOCK_USERS.some(
      (u) => u.email === form.email && u.password === form.password
    );
    const isAnyValid = form.email.includes('@') && form.password.length >= 6;

    if (isDemo || isAnyValid) {
      // Persist a mock token (placeholder for real auth)
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('examprep-token', 'mock-jwt-token');
      storage.setItem('examprep-user', JSON.stringify({
        email: form.email,
        name: form.email.split('@')[0],
      }));
      setLoading(false);
      navigate('/exams');
    } else {
      setLoading(false);
      setAuthError('Invalid email or password. Please try again.');
    }
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in to continue your preparation."
      footer={
        <p>
          Don't have an account?{' '}
          <Link to="/register">Create one →</Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {authError && (
          <div className="auth-alert auth-alert--error">
            <span>⚠️</span> {authError}
          </div>
        )}

        <FormInput
          id="login-email"
          label="Email Address"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          placeholder="you@example.com"
          error={errors.email}
          icon="✉️"
        />

        <PasswordInput
          id="login-password"
          label="Password"
          value={form.password}
          onChange={handleChange('password')}
          placeholder="Enter your password"
          error={errors.password}
        />

        <div className="auth-options">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <a href="#forgot" className="auth-forgot" onClick={(e) => e.preventDefault()}>
            Forgot password?
          </a>
        </div>

        <PrimaryButton type="submit" loading={loading}>
          Sign In
        </PrimaryButton>
      </form>

      <div className="auth-divider">
        <span>Demo Credentials</span>
      </div>
      <div className="auth-demo-hint">
        <code>demo@examprep.ai</code> / <code>Demo1234</code>
      </div>
    </AuthCard>
  );
}
