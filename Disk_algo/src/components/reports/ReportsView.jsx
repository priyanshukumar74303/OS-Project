import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Download, Trash2, GitCompare, Filter } from 'lucide-react';
import { buildSimulationCsv, downloadCsv } from '../../utils/csvExport';
import { StatusBadge } from '../common/StatusBadge';

export function ReportsView({ history, latestFullResult, onClearHistory }) {
  const [algoFilter, setAlgoFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesAlgo = algoFilter === 'ALL' || item.algorithm === algoFilter;
      const matchesDate = !dateFilter || item.timestamp.slice(0, 10) === dateFilter;
      return matchesAlgo && matchesDate;
    });
  }, [history, algoFilter, dateFilter]);

  const comparedRuns = useMemo(
    () => history.filter((h) => selectedIds.includes(h.id)),
    [history, selectedIds]
  );

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(-4)
    );
  };

  const handleExportLatest = () => {
    if (latestFullResult) {
      const csv = buildSimulationCsv(latestFullResult);
      downloadCsv(`disklab-report-${latestFullResult.algorithm}-${Date.now()}.csv`, csv);
      return;
    }
    if (history.length > 0) {
      const csv = buildSimulationCsv(history[0]);
      downloadCsv(`disklab-report-${history[0].algorithm}-${Date.now()}.csv`, csv);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="lab-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-olive-100 p-2 text-olive-700 dark:bg-olive-900/50 dark:text-olive-300">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-olive-900 dark:text-sand-50">
                Simulation Reports &amp; History
              </h2>
              <p className="text-xs text-olive-500 dark:text-olive-400">
                Export simulation metrics to CSV, filter historical runs, and compare past executions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportLatest}
              disabled={!latestFullResult && history.length === 0}
              className="lab-btn-primary text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export Latest CSV
            </button>

            {history.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="lab-btn-secondary text-xs text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs dark:border-red-900 dark:bg-red-950/40">
                <span className="text-red-700 dark:text-red-300">Confirm clear all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setSelectedIds([]);
                    setConfirmClear(false);
                  }}
                  className="font-semibold text-red-700 underline dark:text-red-300"
                >
                  Yes, Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-olive-600 dark:text-sand-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-sand-200 pt-4 dark:border-lab-border">
          <div className="flex items-center gap-1.5 text-xs text-olive-600 dark:text-olive-300">
            <Filter className="h-3.5 w-3.5" />
            <span>Filter:</span>
          </div>
          <select
            value={algoFilter}
            onChange={(e) => setAlgoFilter(e.target.value)}
            className="lab-input w-44 py-1.5 text-xs"
          >
            <option value="ALL">All Algorithms</option>
            <option value="FCFS">FCFS</option>
            <option value="SSTF">SSTF</option>
            <option value="SCAN">SCAN</option>
            <option value="C-SCAN">C-SCAN</option>
            <option value="LOOK">LOOK</option>
            <option value="C-LOOK">C-LOOK</option>
            <option value="PRIORITY-AGING">PRIORITY-AGING</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="lab-input w-40 py-1.5 text-xs"
          />

          {(algoFilter !== 'ALL' || dateFilter) && (
            <button
              type="button"
              onClick={() => {
                setAlgoFilter('ALL');
                setDateFilter('');
              }}
              className="text-xs text-olive-600 underline dark:text-olive-300"
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* Selected Runs Comparison */}
      {comparedRuns.length >= 2 && (
        <section className="lab-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-olive-600" />
            <h3 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
              Selected History Comparison ({comparedRuns.length} runs)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-sand-200 text-olive-500 dark:border-lab-border">
                  <th className="pb-2 font-medium">Timestamp</th>
                  <th className="pb-2 font-medium">Algorithm</th>
                  <th className="pb-2 font-medium">Requests</th>
                  <th className="pb-2 font-medium">Head Movement</th>
                  <th className="pb-2 font-medium">Avg Seek Dist</th>
                  <th className="pb-2 font-medium">Avg Seek Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200 dark:divide-lab-border">
                {comparedRuns.map((run) => (
                  <tr key={run.id} className="text-olive-900 dark:text-sand-100">
                    <td className="py-2 font-mono">{new Date(run.timestamp).toLocaleString()}</td>
                    <td className="py-2">
                      <StatusBadge variant="olive">{run.algorithm}</StatusBadge>
                    </td>
                    <td className="py-2 font-mono">{run.requestCount}</td>
                    <td className="py-2 font-mono">{run.totalHeadMovement} cyl</td>
                    <td className="py-2 font-mono">{run.averageSeekDistance} cyl</td>
                    <td className="py-2 font-mono">{run.averageSeekTime} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* History Table */}
      <section className="lab-card p-5">
        <h3 className="mb-3 text-sm font-semibold text-olive-900 dark:text-sand-50">
          Simulation History ({filteredHistory.length})
        </h3>
        {filteredHistory.length === 0 ? (
          <p className="py-8 text-center text-xs text-olive-500 dark:text-olive-400">
            No simulation records match the current filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-sand-200 text-olive-500 dark:border-lab-border">
                  <th className="pb-2 font-medium">Compare</th>
                  <th className="pb-2 font-medium">Date &amp; Time</th>
                  <th className="pb-2 font-medium">Algorithm</th>
                  <th className="pb-2 font-medium">Requests</th>
                  <th className="pb-2 font-medium">Head Movement</th>
                  <th className="pb-2 font-medium">Avg Seek Time</th>
                  <th className="pb-2 text-right font-medium">Export</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200 dark:divide-lab-border">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="text-olive-900 dark:text-sand-100">
                    <td className="py-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        aria-label={`Select ${item.id} for comparison`}
                      />
                    </td>
                    <td className="py-2.5 font-mono text-[11px]">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge variant="olive">{item.algorithm}</StatusBadge>
                    </td>
                    <td className="py-2.5 font-mono">{item.requestCount}</td>
                    <td className="py-2.5 font-mono">{item.totalHeadMovement} cyl</td>
                    <td className="py-2.5 font-mono">{item.averageSeekTime} ms</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsv(
                            `disklab-${item.algorithm}-${item.id}.csv`,
                            buildSimulationCsv(item)
                          )
                        }
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-olive-700 hover:bg-sand-200 dark:text-sand-200 dark:hover:bg-lab-border"
                      >
                        <Download className="h-3.5 w-3.5" />
                        CSV
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
