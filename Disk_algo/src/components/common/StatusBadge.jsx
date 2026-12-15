import React from 'react';

const VARIANT_CLASSES = {
  olive: 'bg-olive-100 text-olive-800 border-olive-200 dark:bg-olive-900/50 dark:text-olive-200 dark:border-olive-800',
  read: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
  write: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
  neutral: 'bg-sand-200/70 text-olive-700 border-sand-300 dark:bg-lab-dark dark:text-sand-300 dark:border-lab-border',
};

export function StatusBadge({ children, variant = 'neutral' }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      }`}
    >
      {children}
    </span>
  );
}
