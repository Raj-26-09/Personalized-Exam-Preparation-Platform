import React from 'react';

export function Card({ 
  children, 
  className = '',
  hoverEffect = false,
  padding = 'p-5',
  bordered = true,
  ...props 
}) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-xl transition-all duration-200 ${
        bordered ? 'border border-slate-200 dark:border-slate-800' : ''
      } ${
        hoverEffect ? 'hover:shadow-lg hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-blue-900' : 'shadow-sm'
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '', icon: Icon }) {
  return (
    <h3 className={`text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 ${className}`}>
      {Icon && <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
      {children}
    </h3>
  );
}
