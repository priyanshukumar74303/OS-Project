import { finalizeSimulationResult, getServiceOverheadMs } from './metrics';

/**
 * SSTF (Shortest Seek Time First) Disk Scheduling Algorithm.
 * At each step, selects the arrived request closest to the current disk head.
 */
export function runSSTF(requests, diskConfig) {
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('Request queue cannot be empty.');
  }

  const seekTimePerCylinder = Number(diskConfig.seekTimePerCylinder) || 0.1;
  const overhead = getServiceOverheadMs(diskConfig);
  let currentHead = Number(diskConfig.initialHead);
  let currentTime = 0;
  let totalHeadMovement = 0;

  const pending = requests.map((req, index) => ({
    ...req,
    arrivalTime: Number(req.arrivalTime) || 0,
    cylinder: Number(req.cylinder),
    _originalIndex: index,
  }));

  const executionSequence = [];
  const headPath = [currentHead];
  let step = 1;

  while (pending.length > 0) {
    let availableIndices = [];
    for (let i = 0; i < pending.length; i += 1) {
      if (pending[i].arrivalTime <= currentTime) {
        availableIndices.push(i);
      }
    }

    if (availableIndices.length === 0) {
      let minArrival = Infinity;
      for (let i = 0; i < pending.length; i += 1) {
        if (pending[i].arrivalTime < minArrival) {
          minArrival = pending[i].arrivalTime;
        }
      }
      currentTime = minArrival;
      for (let i = 0; i < pending.length; i += 1) {
        if (pending[i].arrivalTime <= currentTime) {
          availableIndices.push(i);
        }
      }
    }

    let bestPendingIdx = availableIndices[0];
    let bestDistance = Math.abs(pending[bestPendingIdx].cylinder - currentHead);

    for (let j = 1; j < availableIndices.length; j += 1) {
      const idx = availableIndices[j];
      const candidate = pending[idx];
      const dist = Math.abs(candidate.cylinder - currentHead);
      const best = pending[bestPendingIdx];

      if (
        dist < bestDistance ||
        (dist === bestDistance && candidate.arrivalTime < best.arrivalTime) ||
        (dist === bestDistance &&
          candidate.arrivalTime === best.arrivalTime &&
          candidate._originalIndex < best._originalIndex)
      ) {
        bestPendingIdx = idx;
        bestDistance = dist;
      }
    }

    const [chosen] = pending.splice(bestPendingIdx, 1);
    const startTime = Math.max(currentTime, chosen.arrivalTime);
    const seekTime = bestDistance * seekTimePerCylinder;
    const completionTime = startTime + seekTime + overhead;

    currentTime = completionTime;
    totalHeadMovement += bestDistance;

    executionSequence.push({
      step,
      id: chosen.id,
      appId: chosen.appId,
      cylinder: chosen.cylinder,
      arrivalTime: chosen.arrivalTime,
      priority: chosen.priority,
      type: chosen.type,
      fromHead: currentHead,
      toHead: chosen.cylinder,
      seekDistance: bestDistance,
      seekTime: Number(seekTime.toFixed(4)),
      startTime: Number(startTime.toFixed(2)),
      waitingTime: Number((startTime - chosen.arrivalTime).toFixed(2)),
      responseTime: Number((completionTime - chosen.arrivalTime).toFixed(2)),
      completionTime: Number(completionTime.toFixed(2)),
      isBoundaryHop: false,
    });

    headPath.push(chosen.cylinder);
    currentHead = chosen.cylinder;
    step += 1;
  }

  return finalizeSimulationResult({
    algorithm: 'SSTF',
    algorithmName: 'Shortest Seek Time First',
    originalQueue: requests,
    executionSequence,
    headPath,
    totalHeadMovement,
    diskConfig,
  });
}
