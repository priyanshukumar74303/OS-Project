import React from 'react';

export function MetricCard({ label, value, unit, subtext, icon: Icon, highlight = false }) {
  return (
    <div
      className={`lab-card p-4 ${
        highlight ? 'border-olive-600/50 dark:border-olive-400/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-olive-600 dark:text-olive-300">
          {label}
        </span>
        {Icon && (
          <div className="rounded-md bg-olive-100 p-1.5 text-olive-700 dark:bg-olive-900/60 dark:text-olive-300">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-semibold text-olive-900 dark:text-sand-50">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-olive-500 dark:text-olive-300">
            {unit}
          </span>
        )}
      </div>
      {subtext && (
        <p className="mt-1 text-xs text-olive-500 dark:text-olive-300/80">{subtext}</p>
      )}
    </div>
  );
}
