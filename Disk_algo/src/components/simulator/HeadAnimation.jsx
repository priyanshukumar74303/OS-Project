import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward, ArrowLeft, ArrowRight, Minus } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export function HeadAnimation({ result, diskConfig }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const sequence = result?.executionSequence || [];
  const totalSteps = sequence.length;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [result]);

  useEffect(() => {
    if (!isPlaying || stepIndex >= totalSteps) {
      if (stepIndex >= totalSteps && isPlaying) {
        setIsPlaying(false);
      }
      return undefined;
    }

    const intervalMs = Math.max(180, Math.round(900 / speed));
    const timer = setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, totalSteps));
    }, intervalMs);

    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, totalSteps, speed]);

  if (!result || totalSteps === 0) return null;

  const minCyl = Number(diskConfig.minCylinder);
  const maxCyl = Number(diskConfig.maxCylinder);
  const span = Math.max(1, maxCyl - minCyl);

  const currentStep = stepIndex > 0 ? sequence[stepIndex - 1] : null;
  const nextStep = stepIndex < totalSteps ? sequence[stepIndex] : null;

  const currentHead = currentStep ? currentStep.toHead : Number(diskConfig.initialHead);
  const previousHead = currentStep ? currentStep.fromHead : Number(diskConfig.initialHead);
  const nextCylinder = nextStep ? nextStep.toHead : 'Done';

  let direction = 'Idle';
  if (currentStep) {
    if (currentStep.toHead > currentStep.fromHead) direction = 'Right';
    else if (currentStep.toHead < currentStep.fromHead) direction = 'Left';
  } else if (nextStep) {
    if (nextStep.toHead > currentHead) direction = 'Right';
    else if (nextStep.toHead < currentHead) direction = 'Left';
  }

  const completedRequests = sequence
    .slice(0, stepIndex)
    .filter((s) => !s.isBoundaryHop);
  const pendingRequests = sequence
    .slice(stepIndex)
    .filter((s) => !s.isBoundaryHop);

  const toPercent = (cyl) => Math.max(0, Math.min(100, ((cyl - minCyl) / span) * 100));

  const handlePlayPause = () => {
    if (stepIndex >= totalSteps) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, totalSteps));
  };

  return (
    <section className="lab-card p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-3 dark:border-lab-border">
        <div>
          <div className="flex items-center gap-2">
            <StatusBadge variant="olive">{result.algorithm}</StatusBadge>
            <h4 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
              Interactive Disk-Head Animator
            </h4>
          </div>
          <p className="mt-0.5 text-xs text-olive-500 dark:text-olive-400">
            Step {stepIndex} of {totalSteps} · Track range {minCyl}–{maxCyl}
          </p>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlayPause}
            className="lab-btn-primary text-xs"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {stepIndex > 0 && stepIndex < totalSteps ? 'Resume' : 'Play'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleStepForward}
            disabled={stepIndex >= totalSteps}
            className="lab-btn-secondary text-xs"
          >
            <StepForward className="h-3.5 w-3.5" />
            Step
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="lab-btn-secondary text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <div className="flex items-center gap-1.5 rounded-lg border border-sand-300 bg-white px-2.5 py-1.5 text-xs dark:border-lab-border dark:bg-lab-dark">
            <span className="text-olive-500 dark:text-olive-400">Speed:</span>
            {[0.5, 1, 2, 4].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
                  speed === s
                    ? 'bg-olive-600 text-sand-50 dark:bg-olive-500 dark:text-lab-dark'
                    : 'text-olive-700 hover:bg-sand-200 dark:text-sand-300 dark:hover:bg-lab-border'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Telemetry */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[11px] text-olive-500 dark:text-olive-400">Current Head</div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-olive-900 dark:text-sand-50">
            {currentHead}
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[11px] text-olive-500 dark:text-olive-400">Previous Head</div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-olive-700 dark:text-sand-200">
            {previousHead}
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[11px] text-olive-500 dark:text-olive-400">Next Target</div>
          <div className="mt-0.5 font-mono text-lg font-semibold text-olive-900 dark:text-sand-50">
            {nextCylinder}
          </div>
        </div>
        <div className="rounded-lg border border-sand-200 bg-sand-100/70 p-3 dark:border-lab-border dark:bg-lab-dark">
          <div className="text-[11px] text-olive-500 dark:text-olive-400">Direction</div>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-lg font-semibold text-olive-900 dark:text-sand-50">
            {direction === 'Right' && <ArrowRight className="h-4 w-4 text-olive-600 dark:text-olive-400" />}
            {direction === 'Left' && <ArrowLeft className="h-4 w-4 text-olive-600 dark:text-olive-400" />}
            {direction === 'Idle' && <Minus className="h-4 w-4 text-olive-400" />}
            <span>{direction}</span>
          </div>
        </div>
      </div>

      {/* Visual Track */}
      <div className="rounded-lg border border-sand-200 bg-white p-5 dark:border-lab-border dark:bg-lab-dark">
        <div className="mb-2 flex justify-between font-mono text-[11px] text-olive-500 dark:text-olive-400">
          <span>{minCyl}</span>
          <span>{Math.round((minCyl + maxCyl) / 2)}</span>
          <span>{maxCyl}</span>
        </div>

        <div className="relative h-12">
          {/* Track rail */}
          <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-sand-200 dark:bg-lab-border" />

          {/* Pending request markers */}
          {pendingRequests.map((req) => (
            <div
              key={`pending-${req.step}`}
              style={{ left: `${toPercent(req.cylinder)}%` }}
              title={`Pending ${req.id}: Cyl ${req.cylinder}`}
              className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-600 bg-amber-100 dark:border-amber-400 dark:bg-amber-950"
            />
          ))}

          {/* Completed request markers */}
          {completedRequests.map((req) => (
            <div
              key={`done-${req.step}`}
              style={{ left: `${toPercent(req.cylinder)}%` }}
              title={`Completed ${req.id}: Cyl ${req.cylinder}`}
              className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-olive-400/70 dark:bg-olive-500/60"
            />
          ))}

          {/* Animated Disk Head */}
          <div
            style={{ left: `${toPercent(currentHead)}%` }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-olive-600 text-[10px] font-mono font-bold text-sand-50 shadow-md dark:border-lab-dark dark:bg-olive-400 dark:text-lab-dark">
              H
            </div>
          </div>
        </div>
      </div>

      {/* Completed vs Pending Request Chips */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-sand-200 p-3 dark:border-lab-border">
          <div className="mb-1.5 text-xs font-medium text-olive-700 dark:text-sand-200">
            Completed Requests ({completedRequests.length})
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {completedRequests.length === 0 ? (
              <span className="text-olive-400">None yet</span>
            ) : (
              completedRequests.map((req) => (
                <span
                  key={req.step}
                  className="rounded border border-olive-300 bg-olive-50 px-2 py-0.5 text-olive-800 dark:border-olive-800 dark:bg-olive-900/40 dark:text-olive-200"
                >
                  {req.cylinder}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-sand-200 p-3 dark:border-lab-border">
          <div className="mb-1.5 text-xs font-medium text-olive-700 dark:text-sand-200">
            Pending Requests ({pendingRequests.length})
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {pendingRequests.length === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400">All requests completed</span>
            ) : (
              pendingRequests.map((req) => (
                <span
                  key={req.step}
                  className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
                >
                  {req.cylinder}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
