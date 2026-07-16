function Button({ children, className = '', type = 'button', ...props }) {
  return (
    <button
      className={`rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-600 ${className}`}
      type={type}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
