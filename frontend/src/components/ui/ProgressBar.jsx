import React from 'react';

export function ProgressBar({ 
  value, 
  percentage: propPercentage,
  max = 100, 
  color = 'blue', // 'blue' | 'green' | 'amber' | 'indigo' | 'cyan'
  height = 'h-2', 
  showLabel = false,
  className = '' 
}) {
  const rawValue = propPercentage !== undefined ? propPercentage : value || 0;
  const percentage = Math.min(100, Math.max(0, Math.round((rawValue / max) * 100)));

  const colorStyles = {
    blue: 'bg-gradient-to-r from-[#245F73] to-[#64c4e3]',
    cyan: 'bg-gradient-to-r from-[#245F73] via-[#3892ad] to-[#64c4e3]',
    teal: 'bg-gradient-to-r from-[#1b4b5c] to-[#3892ad]',
    green: 'bg-gradient-to-r from-[#0b8e6c] to-emerald-400',
    amber: 'bg-gradient-to-r from-[#733E24] to-[#f59e0b]',
    indigo: 'bg-gradient-to-r from-[#245F73] to-[#4a8a9e]'
  };

  const isNumericHeight = typeof height === 'number';

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs font-semibold text-[#BBBDBC] mb-1">
          <span>Progress</span>
          <span className="text-[#F2F0EF]">{percentage}%</span>
        </div>
      )}
      <div 
        className={`w-full bg-[#14232c] rounded-full overflow-hidden border border-[#1d3a47]/60 ${isNumericHeight ? '' : height}`}
        style={isNumericHeight ? { height: `${height}px` } : undefined}
      >
        <div
          className={`h-full ${colorStyles[color] || colorStyles.blue} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
