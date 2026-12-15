import { finalizeSimulationResult, getServiceOverheadMs } from '../algorithms/metrics';
import { normalizePriorityValue, getPriorityLabel } from '../utils/fairness';

/**
 * Priority-Based Multi-Application Disk Scheduler with Priority Aging.
 *
 * Prevents starvation of Low/Medium priority applications by boosting
 * effective priority by +1 every `agingInterval` scheduling steps waited.
 */
export function runPriorityAgedScheduler(requests, diskConfig, options = {}) {
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('Request queue cannot be empty.');
  }

  const agingInterval = Math.max(1, Number(options.agingInterval) || 3);
  const seekTimePerCylinder = Number(diskConfig.seekTimePerCylinder) || 0.1;
  const overhead = getServiceOverheadMs(diskConfig);

  let currentHead = Number(diskConfig.initialHead);
  let currentTime = 0;
  let totalHeadMovement = 0;

  const pending = requests.map((req, idx) => ({
    ...req,
    cylinder: Number(req.cylinder),
    arrivalTime: Number(req.arrivalTime) || 0,
    basePriority: normalizePriorityValue(req.priority),
    waitSteps: 0,
    _originalIndex: idx,
  }));

  const executionSequence = [];
  const headPath = [currentHead];
  let stepCounter = 1;
  let agedSelections = 0;

  while (pending.length > 0) {
    let available = pending.filter((r) => r.arrivalTime <= currentTime);

    if (available.length === 0) {
      const minArrival = Math.min(...pending.map((r) => r.arrivalTime));
      currentTime = minArrival;
      available = pending.filter((r) => r.arrivalTime <= currentTime);
    }

    // Calculate effective priority with aging
    available.forEach((req) => {
      req.agedBoost = Math.floor(req.waitSteps / agingInterval);
      req.effectivePriority = req.basePriority + req.agedBoost;
    });

    // Sort by: 1) highest effectivePriority, 2) shortest seek distance, 3) earliest arrival
    available.sort((a, b) => {
      if (b.effectivePriority !== a.effectivePriority) {
        return b.effectivePriority - a.effectivePriority;
      }
      const distA = Math.abs(a.cylinder - currentHead);
      const distB = Math.abs(b.cylinder - currentHead);
      if (distA !== distB) return distA - distB;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a._originalIndex - b._originalIndex;
    });

    const chosen = available[0];
    const chosenIdx = pending.indexOf(chosen);
    pending.splice(chosenIdx, 1);

    // Age remaining arrived requests
    pending.forEach((r) => {
      if (r.arrivalTime <= currentTime) {
        r.waitSteps += 1;
      }
    });

    if (chosen.agedBoost > 0) {
      agedSelections += 1;
    }

    const startTime = Math.max(currentTime, chosen.arrivalTime);
    const seekDistance = Math.abs(chosen.cylinder - currentHead);
    const seekTime = seekDistance * seekTimePerCylinder;
    const completionTime = startTime + seekTime + overhead;

    currentTime = completionTime;
    totalHeadMovement += seekDistance;

    const decisionReason =
      chosen.agedBoost > 0
        ? `Aged +${chosen.agedBoost} (P${chosen.basePriority} → P${chosen.effectivePriority}) after ${chosen.waitSteps} steps`
        : `Priority ${getPriorityLabel(chosen.basePriority)} (P${chosen.basePriority}), closest seek`;

    executionSequence.push({
      step: stepCounter,
      id: chosen.id,
      appId: chosen.appId,
      cylinder: chosen.cylinder,
      arrivalTime: chosen.arrivalTime,
      priority: chosen.basePriority,
      effectivePriority: chosen.effectivePriority,
      agedBoost: chosen.agedBoost,
      waitSteps: chosen.waitSteps,
      decisionReason,
      type: chosen.type,
      fromHead: currentHead,
      toHead: chosen.cylinder,
      seekDistance,
      seekTime: Number(seekTime.toFixed(4)),
      startTime: Number(startTime.toFixed(2)),
      waitingTime: Number((startTime - chosen.arrivalTime).toFixed(2)),
      responseTime: Number((completionTime - chosen.arrivalTime).toFixed(2)),
      completionTime: Number(completionTime.toFixed(2)),
      isBoundaryHop: false,
    });

    headPath.push(chosen.cylinder);
    currentHead = chosen.cylinder;
    stepCounter += 1;
  }

  const baseResult = finalizeSimulationResult({
    algorithm: 'PRIORITY-AGING',
    algorithmName: 'Priority Scheduling with Aging',
    originalQueue: requests,
    executionSequence,
    headPath,
    totalHeadMovement,
    diskConfig,
  });

  return {
    ...baseResult,
    agingInterval,
    agedSelections,
  };
}
