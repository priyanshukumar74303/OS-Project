import React from 'react';
import { StatusBadge } from '../common/StatusBadge';

export function ResultsTable({ result }) {
  if (!result) return null;

  return (
    <div className="lab-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 pb-3 dark:border-lab-border">
        <div>
          <div className="flex items-center gap-2">
            <StatusBadge variant="olive">{result.algorithm}</StatusBadge>
            <h4 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
              {result.algorithmName}
            </h4>
          </div>
          <p className="mt-0.5 text-xs text-olive-500 dark:text-olive-400">
            {result.requestCount} requests processed · Initial head: {result.headPath[0]}
          </p>
        </div>
      </div>

      {/* Extended Phase 2 Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Head Movement
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.totalHeadMovement} <span className="text-[11px] font-normal">cyl</span>
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Avg Seek Dist
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.averageSeekDistance} <span className="text-[11px] font-normal">cyl</span>
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Avg Seek Time
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.averageSeekTime} <span className="text-[11px] font-normal">ms</span>
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Avg Wait Time
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.averageWaitingTime} <span className="text-[11px] font-normal">ms</span>
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Avg Response
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.averageResponseTime} <span className="text-[11px] font-normal">ms</span>
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Exec Time
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.totalExecutionTime} <span className="text-[11px] font-normal">ms</span>
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[10px] uppercase tracking-wider text-olive-500 dark:text-olive-400">
            Throughput
          </div>
          <div className="mt-1 font-mono text-base font-semibold text-olive-900 dark:text-sand-50">
            {result.throughput} <span className="text-[11px] font-normal">req/s</span>
          </div>
        </div>
      </div>

      {/* Head Execution Sequence */}
      <div className="rounded-lg border border-sand-200 p-3 dark:border-lab-border">
        <div className="mb-1.5 text-xs font-medium text-olive-700 dark:text-sand-200">
          Head Execution Sequence
        </div>
        <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
          {result.headPath.map((cyl, idx) => (
            <React.Fragment key={`${cyl}-${idx}`}>
              <span
                className={`rounded border px-2 py-0.5 ${
                  idx === 0
                    ? 'border-olive-600 bg-olive-600 text-sand-50 dark:border-olive-500 dark:bg-olive-500 dark:text-lab-dark'
                    : 'border-sand-300 bg-white text-olive-900 dark:border-lab-border dark:bg-lab-dark dark:text-sand-100'
                }`}
              >
                {cyl}
              </span>
              {idx < result.headPath.length - 1 && (
                <span className="text-olive-400">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step-by-Step Execution Table */}
      <div className="max-h-72 overflow-y-auto rounded-lg border border-sand-200 dark:border-lab-border">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-sand-100 text-olive-600 dark:bg-lab-dark dark:text-olive-300">
            <tr className="border-b border-sand-200 dark:border-lab-border">
              <th className="px-3 py-2 font-medium">Step</th>
              <th className="px-3 py-2 font-medium">Req ID</th>
              <th className="px-3 py-2 font-medium">Movement</th>
              <th className="px-3 py-2 font-medium">Seek Dist</th>
              <th className="px-3 py-2 font-medium">Wait</th>
              <th className="px-3 py-2 font-medium">Response</th>
              <th className="px-3 py-2 font-medium">Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200 bg-white dark:divide-lab-border dark:bg-lab-surface">
            {result.executionSequence.map((step) => (
              <tr
                key={step.step}
                className={`text-olive-900 dark:text-sand-100 ${
                  step.isBoundaryHop ? 'bg-sand-100/60 dark:bg-lab-dark/50' : ''
                }`}
              >
                <td className="px-3 py-2 font-mono text-olive-500">{step.step}</td>
                <td className="px-3 py-2 font-mono font-medium">{step.id}</td>
                <td className="px-3 py-2 font-mono">
                  {step.fromHead} → <strong>{step.toHead}</strong>
                </td>
                <td className="px-3 py-2 font-mono">{step.seekDistance} cyl</td>
                <td className="px-3 py-2 font-mono">{step.waitingTime} ms</td>
                <td className="px-3 py-2 font-mono">{step.responseTime} ms</td>
                <td className="px-3 py-2">
                  <StatusBadge
                    variant={
                      step.isBoundaryHop
                        ? 'neutral'
                        : step.type === 'Read'
                          ? 'read'
                          : 'write'
                    }
                  >
                    {step.isBoundaryHop ? 'Boundary' : step.type}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
