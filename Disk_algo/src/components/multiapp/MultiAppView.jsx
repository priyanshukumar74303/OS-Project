import React, { useState, useMemo } from 'react';
import {
  Layers,
  ShieldCheck,
  Sparkles,
  Download,
  Play,
  Plus,
  Trash2,
  Scale,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { runPriorityAgedScheduler } from '../../algorithms/priorityScheduler';
import { computeApplicationFairness, getPriorityLabel } from '../../utils/fairness';
import { recommendAlgorithm } from '../../utils/recommender';
import { generateMultiAppRequests } from '../../utils/requestGenerator';
import { buildAppMetricsCsv, downloadCsv } from '../../utils/csvExport';
import { StatusBadge } from '../common/StatusBadge';

const PRESET_APPS = [
  { id: 'APP-OS', name: 'Operating System', requestCount: 4, priority: 5, accessPattern: 'Random', requestType: 'Mixed' },
  { id: 'APP-DB', name: 'Database', requestCount: 5, priority: 5, accessPattern: 'Random', requestType: 'Mixed' },
  { id: 'APP-BR', name: 'Browser', requestCount: 4, priority: 3, accessPattern: 'Random', requestType: 'Read' },
  { id: 'APP-FM', name: 'File Manager', requestCount: 4, priority: 3, accessPattern: 'Sequential', requestType: 'Mixed' },
  { id: 'APP-MP', name: 'Media Player', requestCount: 4, priority: 1, accessPattern: 'Sequential', requestType: 'Read' },
];

export function MultiAppView({
  diskConfig,
  applications,
  requestQueue,
  onSetApplications,
  onSetQueue,
  onRecordSimulation,
}) {
  const [agingInterval, setAgingInterval] = useState(3);
  const [priorityResult, setPriorityResult] = useState(null);

  const activeResult = priorityResult;

  const fairness = useMemo(() => {
    if (!activeResult) return null;
    return computeApplicationFairness(activeResult, applications);
  }, [activeResult, applications]);

  const recommendation = useMemo(() => {
    if (!requestQueue || requestQueue.length === 0) return null;
    return recommendAlgorithm(requestQueue, diskConfig, applications);
  }, [requestQueue, diskConfig, applications]);

  const handleLoadPresets = () => {
    onSetApplications(PRESET_APPS);
    const queue = generateMultiAppRequests(PRESET_APPS, diskConfig, {
      staggeredArrival: true,
      maxQueueSize: Math.max(diskConfig.queueSize, 21),
    });
    onSetQueue(queue);
    setPriorityResult(null);
  };

  const handleRunPriorityScheduler = () => {
    let queueToRun = requestQueue;
    if (queueToRun.length === 0 && applications.length > 0) {
      queueToRun = generateMultiAppRequests(applications, diskConfig, {
        staggeredArrival: true,
        maxQueueSize: Math.max(diskConfig.queueSize, 30),
      });
      onSetQueue(queueToRun);
    }
    if (queueToRun.length === 0) return;

    const res = runPriorityAgedScheduler(queueToRun, diskConfig, { agingInterval });
    setPriorityResult(res);
    onRecordSimulation(res);
  };

  const handleExportAppCsv = () => {
    if (!fairness) return;
    const csv = buildAppMetricsCsv(fairness.appMetrics);
    downloadCsv(`disklab-app-fairness-${Date.now()}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="lab-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-olive-100 p-2 text-olive-700 dark:bg-olive-900/50 dark:text-olive-300">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-olive-900 dark:text-sand-50">
                Multi-Application Priority Scheduling &amp; Fairness
              </h2>
              <p className="text-xs text-olive-500 dark:text-olive-400">
                Manage independent app queues, prevent starvation via priority aging, and evaluate Jain&apos;s Fairness Index.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={handleLoadPresets} className="lab-btn-secondary text-xs">
              <Plus className="h-3.5 w-3.5" />
              Load 5 OS App Presets
            </button>

            <div className="flex items-center gap-2 rounded-lg border border-sand-300 bg-white px-3 py-1.5 text-xs dark:border-lab-border dark:bg-lab-dark">
              <label htmlFor="aging-input" className="text-olive-600 dark:text-olive-300">
                Aging Interval:
              </label>
              <input
                id="aging-input"
                type="number"
                min="1"
                max="20"
                value={agingInterval}
                onChange={(e) => setAgingInterval(Math.max(1, Number(e.target.value) || 1))}
                className="w-12 rounded border border-sand-300 bg-sand-50 px-1.5 py-0.5 text-center font-mono text-xs dark:border-lab-border dark:bg-lab-surface"
              />
              <span className="text-olive-500">steps</span>
            </div>

            <button
              type="button"
              onClick={handleRunPriorityScheduler}
              disabled={applications.length === 0 && requestQueue.length === 0}
              className="lab-btn-primary text-xs"
            >
              <Play className="h-3.5 w-3.5" />
              Run Priority + Aging
            </button>
          </div>
        </div>

        {/* Active Applications Strip */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-semibold text-olive-900 dark:text-sand-100">
                    {app.name}
                  </div>
                  <div className="font-mono text-[11px] text-olive-500">{app.id}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onSetApplications(applications.filter((a) => a.id !== app.id))}
                  className="text-olive-400 hover:text-red-600 dark:hover:text-red-400"
                  aria-label={`Remove ${app.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <StatusBadge
                  variant={
                    getPriorityLabel(app.priority) === 'High'
                      ? 'write'
                      : getPriorityLabel(app.priority) === 'Low'
                        ? 'neutral'
                        : 'olive'
                  }
                >
                  {getPriorityLabel(app.priority)} (P{app.priority})
                </StatusBadge>
                <span className="font-mono text-olive-600 dark:text-olive-300">
                  {app.requestCount} reqs · {app.accessPattern}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Adaptive Recommendation Engine */}
      {recommendation && (
        <section className="lab-card border-olive-600/40 p-5 dark:border-olive-500/40">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-200 pb-3 dark:border-lab-border">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-olive-600 p-2 text-sand-50 dark:bg-olive-500 dark:text-lab-dark">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
                  Adaptive Rule-Based Scheduling Recommendation
                </h3>
                <p className="text-xs text-olive-500 dark:text-olive-400">
                  Transparent rule-based analysis of {recommendation.workloadProfile.requestCount} requests ({recommendation.workloadProfile.spreadPct}% disk span, {recommendation.workloadProfile.sequentialityPct}% sequentiality)
                </p>
              </div>
            </div>
            <StatusBadge variant="olive">
              Recommended: {recommendation.recommendedAlgorithm}
            </StatusBadge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-2.5">
              <p className="text-sm text-olive-800 dark:text-sand-100">
                <strong>Why {recommendation.recommendedAlgorithm}:</strong> {recommendation.reason}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    Expected Advantages
                  </div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-emerald-700 dark:text-emerald-200">
                    {recommendation.advantages.map((adv) => (
                      <li key={adv}>{adv}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-900 dark:bg-amber-950/30">
                  <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    Possible Trade-offs
                  </div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-amber-700 dark:text-amber-200">
                    {recommendation.disadvantages.map((dis) => (
                      <li key={dis}>{dis}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3.5 dark:border-lab-border dark:bg-lab-dark space-y-2">
              <div className="text-xs font-semibold text-olive-900 dark:text-sand-50">
                Comparison vs FCFS Baseline
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-olive-600 dark:text-olive-300">Head Movement Saved:</span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {recommendation.vsFcfs.headMovementSaved} cyl
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-olive-600 dark:text-olive-300">Seek Time Saved:</span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {recommendation.vsFcfs.seekTimeSavedMs} ms
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-olive-600 dark:text-olive-300">Throughput Gain:</span>
                <span className="font-mono font-semibold text-olive-900 dark:text-sand-50">
                  {recommendation.vsFcfs.throughputGainPct >= 0 ? '+' : ''}
                  {recommendation.vsFcfs.throughputGainPct}%
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Priority Aging & Fairness Results */}
      {activeResult && fairness && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lab-card p-4">
              <div className="flex items-center justify-between text-xs text-olive-500">
                <span>Jain&apos;s Fairness Index</span>
                <Scale className="h-4 w-4 text-olive-600" />
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-olive-900 dark:text-sand-50">
                {fairness.overallFairnessScore}%
              </div>
              <p className="mt-1 text-[11px] text-olive-500">
                Req: {fairness.jainsRequestFairness} · Resp: {fairness.jainsResponseFairness}
              </p>
            </div>
            <div className="lab-card p-4">
              <div className="flex items-center justify-between text-xs text-olive-500">
                <span>Starvation Prevention</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-olive-900 dark:text-sand-50">
                {activeResult.agedSelections}
              </div>
              <p className="mt-1 text-[11px] text-olive-500">
                Requests boosted via priority aging
              </p>
            </div>
            <div className="lab-card p-4">
              <div className="text-xs text-olive-500">Total Head Movement</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-olive-900 dark:text-sand-50">
                {activeResult.totalHeadMovement} <span className="text-xs font-normal">cyl</span>
              </div>
              <p className="mt-1 text-[11px] text-olive-500">
                Avg wait: {activeResult.averageWaitingTime} ms
              </p>
            </div>
            <div className="lab-card p-4">
              <div className="text-xs text-olive-500">Throughput</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-olive-900 dark:text-sand-50">
                {activeResult.throughput} <span className="text-xs font-normal">req/s</span>
              </div>
              <p className="mt-1 text-[11px] text-olive-500">
                Total exec: {activeResult.totalExecutionTime} ms
              </p>
            </div>
          </section>

          {/* Application Performance Table + Chart */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <section className="lab-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
                  Application-Level Fairness Breakdown
                </h3>
                <button
                  type="button"
                  onClick={handleExportAppCsv}
                  className="lab-btn-secondary px-2.5 py-1 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-sand-200 text-olive-500 dark:border-lab-border">
                      <th className="pb-2 font-medium">App</th>
                      <th className="pb-2 font-medium">Priority</th>
                      <th className="pb-2 font-medium">Served</th>
                      <th className="pb-2 font-medium">Avg Wait</th>
                      <th className="pb-2 font-medium">Share</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200 dark:divide-lab-border">
                    {fairness.appMetrics.map((m) => (
                      <tr key={m.appId} className="text-olive-900 dark:text-sand-100">
                        <td className="py-2 font-medium">{m.appName}</td>
                        <td className="py-2 font-mono">{m.priorityLabel}</td>
                        <td className="py-2 font-mono">{m.requestsServed}</td>
                        <td className="py-2 font-mono">{m.averageWaitingTime} ms</td>
                        <td className="py-2 font-mono">{m.resourceSharePct}%</td>
                        <td className="py-2">
                          <StatusBadge variant={m.completionStatus === 'Completed' ? 'read' : 'neutral'}>
                            {m.completionStatus}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lab-card p-5">
              <h3 className="mb-3 text-sm font-semibold text-olive-900 dark:text-sand-50">
                Application Waiting vs Response Time (ms)
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={fairness.appMetrics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D5CCB9" opacity={0.5} />
                    <XAxis dataKey="appName" tick={{ fontSize: 10 }} stroke="#75906A" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#75906A" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF8F4',
                        borderColor: '#D5CCB9',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#1D241B',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="averageWaitingTime" name="Avg Wait (ms)" fill="#B8AC94" />
                    <Bar dataKey="averageResponseTime" name="Avg Response (ms)" fill="#3D4D39" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Transparent Priority Aging Decision Log */}
          <section className="lab-card p-5">
            <h3 className="mb-3 text-sm font-semibold text-olive-900 dark:text-sand-50">
              Transparent Scheduling &amp; Aging Decisions
            </h3>
            <div className="max-h-64 overflow-y-auto rounded-lg border border-sand-200 dark:border-lab-border">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-sand-100 text-olive-600 dark:bg-lab-dark dark:text-olive-300">
                  <tr className="border-b border-sand-200 dark:border-lab-border">
                    <th className="px-3 py-2 font-medium">Step</th>
                    <th className="px-3 py-2 font-medium">Req</th>
                    <th className="px-3 py-2 font-medium">App</th>
                    <th className="px-3 py-2 font-medium">Cylinder</th>
                    <th className="px-3 py-2 font-medium">Priority</th>
                    <th className="px-3 py-2 font-medium">Scheduling Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200 bg-white dark:divide-lab-border dark:bg-lab-surface">
                  {activeResult.executionSequence.map((s) => (
                    <tr
                      key={s.step}
                      className={s.agedBoost > 0 ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}
                    >
                      <td className="px-3 py-2 font-mono">{s.step}</td>
                      <td className="px-3 py-2 font-mono font-medium">{s.id}</td>
                      <td className="px-3 py-2 font-mono">{s.appId}</td>
                      <td className="px-3 py-2 font-mono">{s.cylinder}</td>
                      <td className="px-3 py-2 font-mono">
                        P{s.priority} → <strong>P{s.effectivePriority}</strong>
                      </td>
                      <td className="px-3 py-2 text-olive-700 dark:text-sand-200">
                        {s.decisionReason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
