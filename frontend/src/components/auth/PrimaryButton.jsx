import React from 'react';

/**
 * PrimaryButton — Full-width submit button with loading state.
 *
 * Props:
 *  - children    — button label
 *  - loading     — shows spinner + disables button
 *  - disabled    — manual disable
 *  - ...rest     — forwarded to <button>
 */
export default function PrimaryButton({
  children,
  loading = false,
  disabled = false,
  ...rest
}) {
  return (
    <button
      className="auth-btn"
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <>
          <span className="auth-btn__spinner" aria-hidden="true" />
          Please wait…
        </>
      ) : (
        children
      )}
    </button>
  );
}
