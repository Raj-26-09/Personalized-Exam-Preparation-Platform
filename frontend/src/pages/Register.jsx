import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthCard, FormInput, PasswordInput, PrimaryButton } from '../components/auth';

/* ── Validators ──────────────────────────────────────────────── */
const validate = (f) => {
  const errs = {};
  if (!f.fullName.trim()) errs.fullName = 'Full name is required.';
  else if (f.fullName.trim().length < 2) errs.fullName = 'Name must be at least 2 characters.';

  if (!f.email.trim()) errs.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errs.email = 'Enter a valid email address.';

  if (!f.password) errs.password = 'Password is required.';
  else if (f.password.length < 8) errs.password = 'Password must be at least 8 characters.';
  else if (!/[A-Z]/.test(f.password)) errs.password = 'Must contain an uppercase letter.';
  else if (!/[0-9]/.test(f.password)) errs.password = 'Must contain a number.';

  if (!f.confirmPassword) errs.confirmPassword = 'Please confirm your password.';
  else if (f.password !== f.confirmPassword) errs.confirmPassword = 'Passwords do not match.';

  return errs;
};

/* ── Password strength ───────────────────────────────────────── */
const getStrength = (pw) => {
  if (!pw) return { level: 0, label: '' };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { level: score, label: labels[score] };
};

const strengthColors = ['', 'var(--error)', 'var(--warning)', 'var(--primary)', 'var(--success)'];

/* ── Component ───────────────────────────────────────────────── */
export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const strength = getStrength(form.password);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear field error on change
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    // ── Mock registration (replace with real API later) ──
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSuccess(true);

    // Navigate to login after brief success message
    setTimeout(() => navigate('/login'), 1800);
  };

  return (
    <AuthCard
      title="Create Your Account"
      subtitle="Start your personalised exam preparation journey."
      footer={
        <p>
          Already have an account?{' '}
          <Link to="/login">Sign in →</Link>
        </p>
      }
    >
      {success ? (
        <div className="auth-success">
          <span className="auth-success__icon">✅</span>
          <h3>Registration Successful!</h3>
          <p>Redirecting you to login…</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <FormInput
            id="reg-fullname"
            label="Full Name"
            type="text"
            value={form.fullName}
            onChange={handleChange('fullName')}
            placeholder="e.g. Raj Parmar"
            error={errors.fullName}
            icon="👤"
          />

          <FormInput
            id="reg-email"
            label="Email Address"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="you@example.com"
            error={errors.email}
            icon="✉️"
          />

          <PasswordInput
            id="reg-password"
            label="Password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            error={errors.password}
          />

          {/* Password strength bar */}
          {form.password && (
            <div className="auth-strength">
              <div className="auth-strength__track">
                <div
                  className="auth-strength__fill"
                  style={{
                    width: `${(strength.level / 4) * 100}%`,
                    background: strengthColors[strength.level],
                  }}
                />
              </div>
              <span
                className="auth-strength__label"
                style={{ color: strengthColors[strength.level] }}
              >
                {strength.label}
              </span>
            </div>
          )}

          <PasswordInput
            id="reg-confirm"
            label="Confirm Password"
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            placeholder="Re-enter your password"
            error={errors.confirmPassword}
          />

          <PrimaryButton type="submit" loading={loading}>
            Create Account
          </PrimaryButton>
        </form>
      )}
    </AuthCard>
  );
}
