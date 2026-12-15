import React from 'react';
import { Award } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ALGORITHMS } from '../../algorithms';
import { StatusBadge } from '../common/StatusBadge';

export function ComparisonDashboard({ results }) {
  if (!results || results.length === 0) return null;

  const best = [...results].sort(
    (a, b) => a.totalHeadMovement - b.totalHeadMovement || b.throughput - a.throughput
  )[0];

  const fcfsBaseline = results.find((r) => r.algorithm === 'FCFS') || results[0];

  const chartData = results.map((r) => ({
    algorithm: r.algorithm,
    totalHeadMovement: r.totalHeadMovement,
    throughput: r.throughput,
    averageSeekTime: r.averageSeekTime,
  }));

  return (
    <div className="space-y-5">
      {/* Best Algorithm Banner */}
      <section className="lab-card border-olive-600/40 bg-olive-50/70 p-4 dark:border-olive-500/40 dark:bg-olive-900/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-olive-600 text-sand-50 dark:bg-olive-500 dark:text-lab-dark">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-olive-600 dark:text-olive-300">
                Best Performing Algorithm for Current Workload
              </div>
              <div className="text-base font-semibold text-olive-900 dark:text-sand-50">
                {best.algorithm} ({best.algorithmName}) — {best.totalHeadMovement} cylinders total movement
              </div>
            </div>
          </div>
          <div className="font-mono text-xs text-olive-700 dark:text-olive-200">
            Throughput: <strong>{best.throughput} req/s</strong> · Avg Seek: <strong>{best.averageSeekTime} ms</strong>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="lab-card p-5">
        <div className="mb-3">
          <h4 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
            All-6 Algorithm Performance Comparison
          </h4>
          <p className="text-xs text-olive-500 dark:text-olive-400">
            Executed on identical request queue ({fcfsBaseline.requestCount} requests). Deltas shown relative to FCFS baseline.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-sand-200 text-olive-500 dark:border-lab-border dark:text-olive-400">
                <th className="pb-2.5 pr-3 font-medium">Algorithm</th>
                <th className="pb-2.5 px-2 font-medium">Head Movement</th>
                <th className="pb-2.5 px-2 font-medium">Avg Seek Dist</th>
                <th className="pb-2.5 px-2 font-medium">Avg Seek Time</th>
                <th className="pb-2.5 px-2 font-medium">Avg Wait</th>
                <th className="pb-2.5 px-2 font-medium">Avg Response</th>
                <th className="pb-2.5 px-2 font-medium">Exec Time</th>
                <th className="pb-2.5 px-2 font-medium">Throughput</th>
                <th className="pb-2.5 pl-2 font-medium">vs FCFS Seek</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 dark:divide-lab-border">
              {results.map((r) => {
                const isBest = r.algorithm === best.algorithm;
                const seekDiff = Number((r.averageSeekTime - fcfsBaseline.averageSeekTime).toFixed(4));
                return (
                  <tr
                    key={r.algorithm}
                    className={`${
                      isBest ? 'bg-olive-50/70 dark:bg-olive-900/20' : ''
                    } text-olive-900 dark:text-sand-100`}
                  >
                    <td className="py-2.5 pr-3 font-mono font-semibold">
                      <div className="flex items-center gap-1.5">
                        <span>{r.algorithm}</span>
                        {isBest && <StatusBadge variant="olive">Best</StatusBadge>}
                      </div>
                    </td>
                    <td className="px-2 py-2.5 font-mono">{r.totalHeadMovement} cyl</td>
                    <td className="px-2 py-2.5 font-mono">{r.averageSeekDistance} cyl</td>
                    <td className="px-2 py-2.5 font-mono">{r.averageSeekTime} ms</td>
                    <td className="px-2 py-2.5 font-mono">{r.averageWaitingTime} ms</td>
                    <td className="px-2 py-2.5 font-mono">{r.averageResponseTime} ms</td>
                    <td className="px-2 py-2.5 font-mono">{r.totalExecutionTime} ms</td>
                    <td className="px-2 py-2.5 font-mono">{r.throughput} req/s</td>
                    <td className="py-2.5 pl-2 font-mono">
                      {r.algorithm === 'FCFS' ? (
                        <span className="text-olive-400">Baseline</span>
                      ) : seekDiff <= 0 ? (
                        <span className="text-emerald-700 dark:text-emerald-400">{seekDiff} ms</span>
                      ) : (
                        <span className="text-amber-700 dark:text-amber-400">+{seekDiff} ms</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Comparison Bar Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="lab-card p-5">
          <h4 className="mb-3 text-sm font-semibold text-olive-900 dark:text-sand-50">
            Total Head Movement (Lower is Better)
          </h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D5CCB9" opacity={0.5} />
                <XAxis dataKey="algorithm" tick={{ fontSize: 11 }} stroke="#75906A" />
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
                <Bar dataKey="totalHeadMovement" name="Total Cylinders" fill="#3D4D39" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lab-card p-5">
          <h4 className="mb-3 text-sm font-semibold text-olive-900 dark:text-sand-50">
            Throughput Comparison (Higher is Better)
          </h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D5CCB9" opacity={0.5} />
                <XAxis dataKey="algorithm" tick={{ fontSize: 11 }} stroke="#75906A" />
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
                <Bar dataKey="throughput" name="Throughput (req/s)" fill="#75906A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Strengths & Weaknesses */}
      <section className="lab-card p-5">
        <h4 className="mb-3 text-sm font-semibold text-olive-900 dark:text-sand-50">
          Algorithm Strengths &amp; Weaknesses
        </h4>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ALGORITHMS.map((algo) => (
            <div
              key={algo.id}
              className="rounded-lg border border-sand-200 bg-sand-100/60 p-3.5 dark:border-lab-border dark:bg-lab-dark"
            >
              <div className="font-mono text-xs font-semibold text-olive-900 dark:text-sand-50">
                {algo.shortName} · <span className="font-sans font-normal text-olive-600 dark:text-olive-300">{algo.name}</span>
              </div>
              <p className="mt-2 text-xs text-emerald-800 dark:text-emerald-300">
                <strong>Strengths:</strong> {algo.strengths}
              </p>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                <strong>Weaknesses:</strong> {algo.weaknesses}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
