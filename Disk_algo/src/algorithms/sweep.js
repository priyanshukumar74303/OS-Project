import { finalizeSimulationResult, getServiceOverheadMs } from './metrics';

/**
 * Shared elevator/sweep runner for SCAN, C-SCAN, LOOK, and C-LOOK.
 * Supports Left/Right initial direction, duplicate requests, and boundary handling.
 */
export function runSweepAlgorithm({
  algorithm,
  algorithmName,
  requests,
  diskConfig,
  circular = false,
  hitBoundary = false,
}) {
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('Request queue cannot be empty.');
  }

  const minCyl = Number(diskConfig.minCylinder);
  const maxCyl = Number(diskConfig.maxCylinder);
  const initialHead = Number(diskConfig.initialHead);
  const direction = diskConfig.direction === 'left' ? 'left' : 'right';
  const seekTimePerCylinder = Number(diskConfig.seekTimePerCylinder) || 0.1;
  const overhead = getServiceOverheadMs(diskConfig);

  const normalized = requests.map((req, idx) => ({
    ...req,
    cylinder: Number(req.cylinder),
    arrivalTime: Number(req.arrivalTime) || 0,
    _originalIndex: idx,
  }));

  // Partition requests relative to initialHead
  const left = normalized
    .filter((r) => (direction === 'left' ? r.cylinder <= initialHead : r.cylinder < initialHead))
    .sort((a, b) => b.cylinder - a.cylinder || a._originalIndex - b._originalIndex);

  const right = normalized
    .filter((r) => (direction === 'right' ? r.cylinder >= initialHead : r.cylinder > initialHead))
    .sort((a, b) => a.cylinder - b.cylinder || a._originalIndex - b._originalIndex);

  const executionSequence = [];
  const headPath = [initialHead];
  let currentHead = initialHead;
  let currentTime = 0;
  let totalHeadMovement = 0;
  let stepCounter = 1;

  const moveToRequest = (req) => {
    const startTime = Math.max(currentTime, req.arrivalTime);
    const seekDistance = Math.abs(req.cylinder - currentHead);
    const seekTime = seekDistance * seekTimePerCylinder;
    const completionTime = startTime + seekTime + overhead;

    totalHeadMovement += seekDistance;
    currentTime = completionTime;

    executionSequence.push({
      step: stepCounter,
      id: req.id,
      appId: req.appId,
      cylinder: req.cylinder,
      arrivalTime: req.arrivalTime,
      priority: req.priority,
      type: req.type,
      fromHead: currentHead,
      toHead: req.cylinder,
      seekDistance,
      seekTime: Number(seekTime.toFixed(4)),
      startTime: Number(startTime.toFixed(2)),
      waitingTime: Number((startTime - req.arrivalTime).toFixed(2)),
      responseTime: Number((completionTime - req.arrivalTime).toFixed(2)),
      completionTime: Number(completionTime.toFixed(2)),
      isBoundaryHop: false,
    });

    headPath.push(req.cylinder);
    currentHead = req.cylinder;
    stepCounter += 1;
  };

  const moveToBoundary = (boundaryCyl, label) => {
    if (currentHead === boundaryCyl) return;
    const seekDistance = Math.abs(boundaryCyl - currentHead);
    const seekTime = seekDistance * seekTimePerCylinder;
    const completionTime = currentTime + seekTime;

    totalHeadMovement += seekDistance;
    currentTime = completionTime;

    executionSequence.push({
      step: stepCounter,
      id: label,
      appId: 'BOUNDARY',
      cylinder: boundaryCyl,
      arrivalTime: 0,
      priority: 0,
      type: 'Seek',
      fromHead: currentHead,
      toHead: boundaryCyl,
      seekDistance,
      seekTime: Number(seekTime.toFixed(4)),
      startTime: Number((completionTime - seekTime).toFixed(2)),
      waitingTime: 0,
      responseTime: 0,
      completionTime: Number(completionTime.toFixed(2)),
      isBoundaryHop: true,
    });

    headPath.push(boundaryCyl);
    currentHead = boundaryCyl;
    stepCounter += 1;
  };

  if (direction === 'right') {
    right.forEach(moveToRequest);

    if (left.length > 0) {
      if (hitBoundary) {
        moveToBoundary(maxCyl, 'BOUNDARY-MAX');
      }
      if (circular) {
        if (hitBoundary) {
          moveToBoundary(minCyl, 'BOUNDARY-MIN');
        }
        // In circular algorithms, reverse the left list to ascending order (lowest to highest)
        const ascendingLeft = [...left].sort(
          (a, b) => a.cylinder - b.cylinder || a._originalIndex - b._originalIndex
        );
        ascendingLeft.forEach(moveToRequest);
      } else {
        left.forEach(moveToRequest);
      }
    }
  } else {
    left.forEach(moveToRequest);

    if (right.length > 0) {
      if (hitBoundary) {
        moveToBoundary(minCyl, 'BOUNDARY-MIN');
      }
      if (circular) {
        if (hitBoundary) {
          moveToBoundary(maxCyl, 'BOUNDARY-MAX');
        }
        // In circular left-ward sweep, jump to highest and sweep down
        const descendingRight = [...right].sort(
          (a, b) => b.cylinder - a.cylinder || a._originalIndex - b._originalIndex
        );
        descendingRight.forEach(moveToRequest);
      } else {
        right.forEach(moveToRequest);
      }
    }
  }

  return finalizeSimulationResult({
    algorithm,
    algorithmName,
    originalQueue: requests,
    executionSequence,
    headPath,
    totalHeadMovement,
    diskConfig,
  });
}
