import React, { useState } from 'react';

/**
 * PasswordInput — Input with show/hide toggle, label, and error.
 *
 * Props:
 *  - id, label, value, onChange, placeholder, error  (same as FormInput)
 *  - ...rest forwarded to <input>
 */
export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = '',
  error = '',
  ...rest
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`auth-field${error ? ' auth-field--error' : ''}`}>
      {label && (
        <label htmlFor={id} className="auth-field__label">
          {label}
        </label>
      )}
      <div className="auth-field__input-wrap">
        <span className="auth-field__icon">🔒</span>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="auth-field__input"
          autoComplete="current-password"
          {...rest}
        />
        <button
          type="button"
          className="auth-field__toggle"
          onClick={() => setVisible(v => !v)}
          tabIndex={-1}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? '🙈' : '👁️'}
        </button>
      </div>
      {error && <span className="auth-field__error">{error}</span>}
    </div>
  );
}
