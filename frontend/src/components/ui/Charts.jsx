import React from 'react';

export function BarChart({ data, height = 200 }) {
  if (!data || data.length === 0) return null;
  const maxValue = Math.max(...data.map(d => d.hours || d.value || 10));

  return (
    <div className="w-full flex flex-col justify-end gap-2" style={{ height: `${height}px` }}>
      <div className="flex-1 flex items-end justify-between gap-3 px-2">
        {data.map((item, index) => {
          const val = item.hours || item.value || 0;
          const heightPercent = Math.max(8, Math.round((val / maxValue) * 100));
          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2 group relative">
              {/* Tooltip */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-xs py-1 px-2 rounded shadow pointer-events-none whitespace-nowrap z-10">
                {item.day || item.label}: {val} {item.unit || 'hrs'}
              </div>
              {/* Bar */}
              <div
                className="w-full bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-t-md transition-all duration-300"
                style={{ height: `${heightPercent}%` }}
              />
            </div>
          );
        })}
      </div>
      {/* X Axis Labels */}
      <div className="flex justify-between border-t border-slate-100 dark:border-slate-800 pt-2 px-2">
        {data.map((item, index) => (
          <span key={index} className="flex-1 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            {item.day || item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function LineChart({ data, height = 200 }) {
  if (!data || data.length === 0) return null;
  
  const width = 500;
  const h = height - 40;
  const maxVal = Math.max(...data.map(d => d.progress || d.value || 100));
  
  const points = data.map((d, idx) => {
    const x = (idx / (data.length - 1)) * (width - 40) + 20;
    const y = h - ((d.progress || d.value || 0) / maxVal) * (h - 20) + 10;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        {/* Background Grid Lines */}
        <line x1="0" y1="20" x2={width} y2="20" className="stroke-slate-100 dark:stroke-slate-800" strokeDasharray="4" />
        <line x1="0" y1={h / 2} x2={width} y2={h / 2} className="stroke-slate-100 dark:stroke-slate-800" strokeDasharray="4" />
        <line x1="0" y1={h} x2={width} y2={h} className="stroke-slate-200 dark:stroke-slate-800" />

        {/* Line */}
        <polyline
          fill="none"
          stroke="#2563EB"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />

        {/* Points */}
        {data.map((d, idx) => {
          const x = (idx / (data.length - 1)) * (width - 40) + 20;
          const y = h - ((d.progress || d.value || 0) / maxVal) * (h - 20) + 10;
          return (
            <g key={idx} className="group">
              <circle cx={x} cy={y} r="5" className="fill-blue-600 stroke-white dark:stroke-slate-900 stroke-2" />
              <text x={x} y={y - 12} textAnchor="middle" className="text-[10px] font-bold fill-slate-700 dark:fill-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                {d.progress || d.value}%
              </text>
            </g>
          );
        })}
      </svg>
      {/* X Labels */}
      <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mt-2 px-2">
        {data.map((d, i) => (
          <span key={i}>{d.month || d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({ data, size = 160 }) {
  if (!data || data.length === 0) return null;
  const total = data.reduce((acc, d) => acc + d.count, 0);

  let accumulatedAngle = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative inline-flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {data.map((item, idx) => {
            const percentage = item.count / total;
            const strokeDasharray = `${percentage * 314} 314`;
            const strokeDashoffset = -accumulatedAngle * 314;
            accumulatedAngle += percentage;

            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r="50"
                fill="transparent"
                stroke={item.color}
                strokeWidth="18"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{total}</span>
          <span className="text-[10px] uppercase font-semibold text-slate-500">Attempted</span>
        </div>
      </div>
      {/* Legend */}
      <div className="flex flex-col gap-2">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span>{item.label}: <strong className="text-slate-900 dark:text-white">{item.count}</strong> ({item.accuracy}% acc)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
