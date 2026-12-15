import { finalizeSimulationResult, getServiceOverheadMs } from './metrics';

/**
 * FCFS (First-Come, First-Served) Disk Scheduling Algorithm.
 * Serves requests strictly in order of arrival (preserving queue order on ties).
 */
export function runFCFS(requests, diskConfig) {
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('Request queue cannot be empty.');
  }

  const seekTimePerCylinder = Number(diskConfig.seekTimePerCylinder) || 0.1;
  const overhead = getServiceOverheadMs(diskConfig);
  let currentHead = Number(diskConfig.initialHead);

  const ordered = requests
    .map((req, index) => ({ ...req, _originalIndex: index }))
    .sort((a, b) => {
      const arrivalDiff = (Number(a.arrivalTime) || 0) - (Number(b.arrivalTime) || 0);
      return arrivalDiff !== 0 ? arrivalDiff : a._originalIndex - b._originalIndex;
    });

  let totalHeadMovement = 0;
  let currentTime = 0;
  const executionSequence = [];
  const headPath = [currentHead];

  ordered.forEach((req, idx) => {
    const arrival = Number(req.arrivalTime) || 0;
    const startTime = Math.max(currentTime, arrival);

    const targetCylinder = Number(req.cylinder);
    const seekDistance = Math.abs(targetCylinder - currentHead);
    const seekTime = seekDistance * seekTimePerCylinder;
    const completionTime = startTime + seekTime + overhead;

    currentTime = completionTime;
    totalHeadMovement += seekDistance;

    executionSequence.push({
      step: idx + 1,
      id: req.id,
      appId: req.appId,
      cylinder: targetCylinder,
      arrivalTime: arrival,
      priority: req.priority,
      type: req.type,
      fromHead: currentHead,
      toHead: targetCylinder,
      seekDistance,
      seekTime: Number(seekTime.toFixed(4)),
      startTime: Number(startTime.toFixed(2)),
      waitingTime: Number((startTime - arrival).toFixed(2)),
      responseTime: Number((completionTime - arrival).toFixed(2)),
      completionTime: Number(completionTime.toFixed(2)),
      isBoundaryHop: false,
    });

    headPath.push(targetCylinder);
    currentHead = targetCylinder;
  });

  return finalizeSimulationResult({
    algorithm: 'FCFS',
    algorithmName: 'First-Come, First-Served',
    originalQueue: requests,
    executionSequence,
    headPath,
    totalHeadMovement,
    diskConfig,
  });
}
