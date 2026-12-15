import React, { useState } from 'react';
import { Play, GitCompare, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { ALGORITHMS, runAlgorithm, runAllAlgorithms } from '../../algorithms';
import { ResultsTable } from './ResultsTable';
import { HeadAnimation } from './HeadAnimation';
import { SimulationCharts } from './SimulationCharts';
import { ComparisonDashboard } from './ComparisonDashboard';

export function AlgorithmRunner({
  diskConfig,
  requestQueue,
  onRecordSimulation,
  onChangeDirection,
}) {
  const [selectedAlgo, setSelectedAlgo] = useState('FCFS');
  const [activeResult, setActiveResult] = useState(null);
  const [comparisonResults, setComparisonResults] = useState([]);
  const [error, setError] = useState('');

  const direction = diskConfig.direction === 'left' ? 'left' : 'right';

  const handleRunSingle = () => {
    setError('');
    if (requestQueue.length === 0) {
      setError('Add or generate at least one disk request before running a simulation.');
      return;
    }

    try {
      const output = runAlgorithm(selectedAlgo, requestQueue, diskConfig);
      setActiveResult(output);
      setComparisonResults([]);
      onRecordSimulation(output);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCompareAll = () => {
    setError('');
    if (requestQueue.length === 0) {
      setError('Add or generate at least one disk request before comparing algorithms.');
      return;
    }

    try {
      const all = runAllAlgorithms(requestQueue, diskConfig);
      setComparisonResults(all);
      const selected = all.find((r) => r.algorithm === selectedAlgo) || all[0];
      setActiveResult(selected);
      onRecordSimulation(selected);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <section className="lab-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-olive-900 dark:text-sand-50">
              Algorithm Execution &amp; Direction
            </h3>
            <p className="text-xs text-olive-500 dark:text-olive-400">
              Select any of the 6 algorithms, set initial sweep direction, or compare all 6 on the same queue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Left / Right Head Direction */}
            <div className="flex items-center rounded-lg border border-sand-300 bg-white p-1 dark:border-lab-border dark:bg-lab-dark">
              <button
                type="button"
                onClick={() => onChangeDirection('left')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  direction === 'left'
                    ? 'bg-olive-600 text-sand-50 dark:bg-olive-500 dark:text-lab-dark'
                    : 'text-olive-700 hover:bg-sand-100 dark:text-sand-300 dark:hover:bg-lab-border'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Left
              </button>
              <button
                type="button"
                onClick={() => onChangeDirection('right')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  direction === 'right'
                    ? 'bg-olive-600 text-sand-50 dark:bg-olive-500 dark:text-lab-dark'
                    : 'text-olive-700 hover:bg-sand-100 dark:text-sand-300 dark:hover:bg-lab-border'
                }`}
              >
                Right
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button type="button" onClick={handleRunSingle} className="lab-btn-primary">
              <Play className="h-4 w-4" />
              Run {selectedAlgo}
            </button>

            <button type="button" onClick={handleCompareAll} className="lab-btn-secondary">
              <GitCompare className="h-4 w-4" />
              Compare All 6
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {ALGORITHMS.map((algo) => {
            const isSelected = selectedAlgo === algo.id;
            return (
              <button
                key={algo.id}
                type="button"
                onClick={() => {
                  setSelectedAlgo(algo.id);
                  if (comparisonResults.length > 0) {
                    const found = comparisonResults.find((r) => r.algorithm === algo.id);
                    if (found) setActiveResult(found);
                  }
                }}
                className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-olive-600 bg-olive-50 ring-2 ring-olive-600/20 dark:border-olive-400 dark:bg-olive-900/40'
                    : 'border-sand-300 bg-white hover:bg-sand-100 dark:border-lab-border dark:bg-lab-dark dark:hover:bg-lab-border/40'
                }`}
              >
                <span className="font-mono text-xs font-semibold text-olive-900 dark:text-sand-100">
                  {algo.shortName}
                </span>
                <span className="mt-1 line-clamp-1 text-[11px] text-olive-600 dark:text-olive-300">
                  {algo.name}
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {activeResult && (
        <>
          <HeadAnimation result={activeResult} diskConfig={diskConfig} />
          <SimulationCharts result={activeResult} diskConfig={diskConfig} />
          <ResultsTable result={activeResult} />
        </>
      )}

      {comparisonResults.length > 0 && (
        <ComparisonDashboard results={comparisonResults} />
      )}
    </div>
  );
}
