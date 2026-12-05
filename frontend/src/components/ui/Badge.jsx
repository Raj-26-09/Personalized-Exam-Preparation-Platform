import React from 'react';

export function Badge({ 
  children, 
  variant = 'slate', // 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'purple'
  size = 'md', // 'sm' | 'md'
  icon: Icon,
  className = '' 
}) {
  const variantStyles = {
    blue: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    red: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    slate: 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60'
  };

  const sizeStyles = {
    sm: 'px-2.5 py-0.5 text-[11px] font-medium gap-1',
    md: 'px-3 py-1 text-xs font-semibold gap-1.5'
  };

  return (
    <span className={`inline-flex items-center rounded-full border cursor-default select-none ${variantStyles[variant] || variantStyles.slate} ${sizeStyles[size]} ${className}`}>
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </span>
  );
}
