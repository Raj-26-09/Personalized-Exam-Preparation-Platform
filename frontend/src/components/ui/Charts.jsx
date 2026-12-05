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

export function LineChart({ data, height = 200, unit = '%', isCount = false }) {
  if (!data || data.length === 0) return null;
  
  const width = 500;
  const h = height - 40;
  const leftMargin = 38;
  const chartWidth = width - leftMargin - 12;

  // Auto-detect if this dataset represents counts (e.g. students, attempts) vs percentages
  const hasCountData = data.some(d => d.students !== undefined || d.count !== undefined);
  const autoCount = isCount || unit !== '%' || hasCountData;
  const effectiveUnit = autoCount && unit === '%' ? (data.some(d => d.students !== undefined) ? 'Students' : '') : unit;

  // Compute scale boundaries
  const values = data.map(d => Number(d.value ?? d.progress ?? d.students ?? 0));
  const rawMax = Math.max(...values, 1);
  const maxVal = autoCount ? Math.max(Math.ceil(rawMax * 1.25), 4) : Math.max(rawMax, 100);

  const getX = (idx) => {
    const divisor = data.length > 1 ? data.length - 1 : 1;
    return leftMargin + (idx / divisor) * chartWidth;
  };

  const getY = (val) => {
    return h - (val / maxVal) * (h - 24) + 12;
  };

  const points = data.map((d, idx) => {
    const val = Number(d.value ?? d.progress ?? d.students ?? 0);
    return `${getX(idx)},${getY(val)}`;
  }).join(' ');

  // SVG Area path for background gradient fill
  const firstX = getX(0);
  const lastX = getX(data.length - 1);
  const areaPoints = `${firstX},${h + 12} ${points} ${lastX},${h + 12}`;

  const formatValue = (v) => {
    if (effectiveUnit === '%') return `${v}%`;
    return effectiveUnit ? `${v} ${effectiveUnit}` : `${v}`;
  };

  const formatYAxis = (v) => {
    if (effectiveUnit === '%') return `${v}%`;
    return `${v}`;
  };

  const midVal = Math.round(maxVal / 2);

  return (
    <div className="w-full">
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="lineChartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3892ad" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#3892ad" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Y-Axis scale labels */}
          <text x={leftMargin - 8} y="16" textAnchor="end" className="text-[10px] font-semibold fill-[#869ab8]/80 font-mono">
            {formatYAxis(maxVal)}
          </text>
          <text x={leftMargin - 8} y={h / 2 + 6} textAnchor="end" className="text-[10px] font-semibold fill-[#869ab8]/80 font-mono">
            {formatYAxis(midVal)}
          </text>
          <text x={leftMargin - 8} y={h + 12} textAnchor="end" className="text-[10px] font-semibold fill-[#869ab8]/80 font-mono">
            {formatYAxis(0)}
          </text>

          {/* Horizontal Grid Lines */}
          <line x1={leftMargin} y1="12" x2={width - 8} y2="12" className="stroke-[#1d3a47]/50" strokeDasharray="4" />
          <line x1={leftMargin} y1={h / 2} x2={width - 8} y2={h / 2} className="stroke-[#1d3a47]/50" strokeDasharray="4" />
          <line x1={leftMargin} y1={h + 12} x2={width - 8} y2={h + 12} className="stroke-[#1d3a47]" />

          {/* Subtle filled gradient area under curve */}
          <polygon
            points={areaPoints}
            fill="url(#lineChartGradient)"
          />

          {/* Line Path */}
          <polyline
            fill="none"
            stroke="#3892ad"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />

          {/* Interactive Points with Tooltip */}
          {data.map((d, idx) => {
            const x = getX(idx);
            const val = Number(d.value ?? d.progress ?? d.students ?? 0);
            const y = getY(val);
            const periodLabel = d.period || d.label || d.month;
            return (
              <g key={idx} className="group cursor-pointer">
                <circle 
                  cx={x} 
                  cy={y} 
                  r="5" 
                  className="fill-[#245F73] stroke-[#080d12] stroke-2 group-hover:r-6 group-hover:fill-[#64c4e3] transition-all" 
                />
                <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                  <rect 
                    x={Math.max(4, Math.min(x - 48, width - 100))} 
                    y={Math.max(4, y - 32)} 
                    width="96" 
                    height="24" 
                    rx="6" 
                    className="fill-[#0e1921] stroke-[#3892ad]/80 shadow-lg" 
                  />
                  <text 
                    x={Math.max(52, Math.min(x, width - 52))} 
                    y={Math.max(4, y - 32) + 16} 
                    textAnchor="middle" 
                    className="text-[10px] font-bold fill-[#F2F0EF]"
                  >
                    {periodLabel ? `${periodLabel}: ` : ''}{formatValue(val)}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* X Labels */}
      <div 
        className="flex justify-between text-[11px] font-medium text-[#869ab8] mt-2.5"
        style={{ paddingLeft: `${leftMargin}px`, paddingRight: '12px' }}
      >
        {data.map((d, i) => (
          <span key={i} className="text-center">{d.month || d.label || d.period}</span>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({ 
  data, 
  size = 160, 
  centerLabel = "Learners", 
  centerValue = null,
  showLegend = true 
}) {
  if (!data || data.length === 0) return null;
  const total = data.reduce((acc, d) => acc + (d.count || 0), 0);
  const displayTotal = centerValue !== null ? centerValue : total;

  let accumulatedAngle = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative inline-flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {data.map((item, idx) => {
            const count = item.count || 0;
            const percentage = total > 0 ? count / total : 0;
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
                stroke={item.color || '#3892ad'}
                strokeWidth="18"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black text-slate-900 dark:text-[#F2F0EF]">{displayTotal}</span>
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-[#869ab8] tracking-wider">{centerLabel}</span>
        </div>
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="flex flex-col gap-2">
          {data.map((item, idx) => {
            const pct = item.percentage !== undefined 
              ? item.percentage 
              : (total > 0 ? Math.round(((item.count || 0) / total) * 100) : 0);
            
            return (
              <div key={idx} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span>
                  {item.label}: <strong className="text-slate-900 dark:text-white">{item.count}</strong>
                  {item.accuracy !== undefined ? (
                    <span className="text-slate-500 dark:text-[#869ab8] ml-1">({item.accuracy}% acc)</span>
                  ) : (
                    <span className="text-slate-500 dark:text-[#869ab8] ml-1">({pct}%)</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
