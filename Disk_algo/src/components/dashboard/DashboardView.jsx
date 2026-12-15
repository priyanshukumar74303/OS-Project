import React from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  HardDrive,
  History,
  Layers,
  Sliders,
  Trash2,
} from 'lucide-react';
import { ALGORITHMS } from '../../algorithms';
import { MetricCard } from '../common/MetricCard';
import { StatusBadge } from '../common/StatusBadge';

export function DashboardView({
  diskConfig,
  applications,
  requestQueue,
  history,
  onNavigate,
  onClearHistory,
}) {
  const latestRun = history[0] || null;
  const activeAlgorithmsCount = ALGORITHMS.filter((a) => a.available).length;

  return (
    <div className="space-y-6">
      {/* Hero / Project Overview */}
      <section className="lab-card p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge variant="olive">OS Lab · Problem Statement 14</StatusBadge>
              <StatusBadge variant="neutral">Phase 3 Complete</StatusBadge>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-olive-900 sm:text-2xl dark:text-sand-50">
              DiskLab – Disk Scheduling Optimization
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-olive-600 dark:text-olive-300">
              Simulate how multiple applications generate read/write I/O requests and analyze how disk scheduling algorithms minimize head movement, reduce seek time, and improve throughput.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('config')}
              className="lab-btn-secondary"
            >
              <Sliders className="h-4 w-4" />
              Configure Disk
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="lab-btn-primary"
            >
              Open Simulator
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Top Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Simulations"
          value={history.length}
          subtext="Stored locally in browser"
          icon={History}
        />
        <MetricCard
          label="Available Algorithms"
          value={`${activeAlgorithmsCount} / ${ALGORITHMS.length}`}
          subtext="All 6 algorithms active"
          icon={Cpu}
          highlight
        />
        <MetricCard
          label="Configured Apps"
          value={applications.length}
          subtext={`${requestQueue.length} requests currently queued`}
          icon={Layers}
        />
        <MetricCard
          label="Disk Geometry"
          value={`${diskConfig.minCylinder}–${diskConfig.maxCylinder}`}
          unit="cyl"
          subtext={`Initial head at ${diskConfig.initialHead} · ${diskConfig.rpm} RPM`}
          icon={HardDrive}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Latest Simulation Result */}
        <section className="lab-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-sand-200 pb-3 dark:border-lab-border">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-olive-600 dark:text-olive-400" />
              <h3 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
                Latest Simulation Result
              </h3>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 text-xs text-olive-500 hover:text-red-600 dark:text-olive-400 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>

          {latestRun ? (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge variant="olive">{latestRun.algorithm}</StatusBadge>
                  <span className="text-xs text-olive-500 dark:text-olive-400">
                    {new Date(latestRun.timestamp).toLocaleString()}
                  </span>
                </div>
                <span className="font-mono text-xs text-olive-600 dark:text-olive-300">
                  {latestRun.requestCount} requests · Head {latestRun.initialHead}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
                  <div className="text-xs text-olive-500 dark:text-olive-400">Total Head Movement</div>
                  <div className="mt-1 font-mono text-lg font-semibold text-olive-900 dark:text-sand-50">
                    {latestRun.totalHeadMovement} <span className="text-xs font-normal">cyl</span>
                  </div>
                </div>
                <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
                  <div className="text-xs text-olive-500 dark:text-olive-400">Avg Seek Distance</div>
                  <div className="mt-1 font-mono text-lg font-semibold text-olive-900 dark:text-sand-50">
                    {latestRun.averageSeekDistance} <span className="text-xs font-normal">cyl</span>
                  </div>
                </div>
                <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
                  <div className="text-xs text-olive-500 dark:text-olive-400">Avg Seek Time</div>
                  <div className="mt-1 font-mono text-lg font-semibold text-olive-900 dark:text-sand-50">
                    {latestRun.averageSeekTime} <span className="text-xs font-normal">ms</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-medium text-olive-600 dark:text-olive-300">
                  Execution Path
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                  {latestRun.headPath.slice(0, 14).map((cyl, idx) => (
                    <React.Fragment key={`${cyl}-${idx}`}>
                      <span className="rounded border border-sand-300 bg-white px-2 py-0.5 text-olive-800 dark:border-lab-border dark:bg-lab-dark dark:text-sand-200">
                        {cyl}
                      </span>
                      {idx < Math.min(latestRun.headPath.length, 14) - 1 && (
                        <span className="text-olive-400">→</span>
                      )}
                    </React.Fragment>
                  ))}
                  {latestRun.headPath.length > 14 && (
                    <span className="text-olive-500">
                      +{latestRun.headPath.length - 14} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-olive-800 dark:text-sand-200">
                No simulations recorded yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-olive-500 dark:text-olive-400">
                Head over to the Simulator to generate requests and run FCFS or SSTF.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="lab-btn-primary mt-4"
              >
                Run First Simulation
              </button>
            </div>
          )}
        </section>

        {/* Available Algorithms List */}
        <section className="lab-card p-5">
          <div className="border-b border-sand-200 pb-3 dark:border-lab-border">
            <h3 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
              Scheduling Algorithms
            </h3>
          </div>
          <div className="mt-3 space-y-2.5">
            {ALGORITHMS.map((algo) => (
              <div
                key={algo.id}
                className={`rounded-lg border p-3 ${
                  algo.available
                    ? 'border-sand-300 bg-white dark:border-lab-border dark:bg-lab-dark'
                    : 'border-dashed border-sand-300 bg-sand-100/50 opacity-70 dark:border-lab-border dark:bg-lab-dark/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-olive-900 dark:text-sand-100">
                    {algo.shortName}
                  </span>
                  <StatusBadge variant={algo.available ? 'olive' : 'neutral'}>
                    {algo.available ? 'Active' : `Phase ${algo.phase}`}
                  </StatusBadge>
                </div>
                <p className="mt-1 text-xs text-olive-600 dark:text-olive-300">
                  {algo.name}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
