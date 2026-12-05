import React from 'react';

export function Card({ 
  children, 
  className = '',
  hoverEffect = false,
  padding = 'p-5',
  bordered = true,
  onClick,
  ...props 
}) {
  const isClickable = Boolean(onClick);
  return (
    <div
      onClick={onClick}
      className={`bg-[#0e1921] text-[#F2F0EF] rounded-2xl transition-all duration-200 transform-gpu ${
        isClickable && !className.includes('cursor-') ? 'cursor-pointer' : ''
      } ${
        bordered ? 'border border-[#1d3a47]/80' : ''
      } ${
        hoverEffect ? 'hover:shadow-xl hover:-translate-y-0.5 hover:border-[#3892ad]/50 hover:shadow-[#245F73]/10' : 'shadow-sm'
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`flex items-center justify-between pb-3 border-b border-[#1d3a47]/80 mb-4 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '', icon: Icon }) {
  return (
    <h3 className={`text-base font-semibold text-[#F2F0EF] flex items-center gap-2 ${className}`}>
      {Icon && <Icon className="w-5 h-5 text-[#64c4e3]" />}
      {children}
    </h3>
  );
}

