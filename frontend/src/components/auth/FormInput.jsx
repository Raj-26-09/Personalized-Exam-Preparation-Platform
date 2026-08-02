import React from 'react';

/**
 * FormInput — Reusable text/email input with label, validation error display,
 * and optional icon.
 *
 * Props:
 *  - id          (string)   — input id + htmlFor on label
 *  - label       (string)   — label text
 *  - type        (string)   — input type, default "text"
 *  - value       (string)   — controlled value
 *  - onChange    (fn)       — change handler
 *  - placeholder (string)   — input placeholder
 *  - error       (string)   — validation error message (falsy = no error)
 *  - icon        (ReactNode)— optional left icon
 *  - ...rest     — forwarded to <input>
 */
export default function FormInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  icon = null,
  ...rest
}) {
  return (
    <div className={`auth-field${error ? ' auth-field--error' : ''}`}>
      {label && (
        <label htmlFor={id} className="auth-field__label">
          {label}
        </label>
      )}
      <div className="auth-field__input-wrap">
        {icon && <span className="auth-field__icon">{icon}</span>}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="auth-field__input"
          autoComplete={type === 'email' ? 'email' : 'off'}
          {...rest}
        />
      </div>
      {error && <span className="auth-field__error">{error}</span>}
    </div>
  );
}
