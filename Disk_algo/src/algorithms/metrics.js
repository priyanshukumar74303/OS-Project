/**
 * Shared simulation timing and performance metric calculations.
 *
 * Documented Simulation Assumptions:
 * - Seek Time = seekDistance * seekTimePerCylinder (ms)
 * - Average Rotational Latency = 0.5 * (60,000 / rpm) (ms)
 * - Standard I/O Block Transfer Time = (0.5 MB / transferRate) * 1000 (ms)
 * - Waiting Time = serviceStartTime - arrivalTime (ms)
 * - Response Time = completionTime - arrivalTime (ms)
 * - Throughput = (requestCount / totalExecutionTime) * 1000 (requests/sec)
 */

export function getServiceOverheadMs(diskConfig) {
  const rpm = Number(diskConfig.rpm) || 7200;
  const transferRate = Number(diskConfig.transferRate) || 150;
  const rotationalLatency = 30000 / rpm; // half rotation in ms
  const transferTime = (0.5 / transferRate) * 1000; // 512 KB block transfer in ms
  return rotationalLatency + transferTime;
}

export function finalizeSimulationResult({
  algorithm,
  algorithmName,
  originalQueue,
  executionSequence,
  headPath,
  totalHeadMovement,
  diskConfig,
}) {
  const seekTimePerCylinder = Number(diskConfig.seekTimePerCylinder) || 0.1;
  const requestSteps = executionSequence.filter((s) => !s.isBoundaryHop);
  const count = requestSteps.length || 1;

  const averageSeekDistance = totalHeadMovement / count;
  const averageSeekTime = averageSeekDistance * seekTimePerCylinder;
  const totalSeekTime = totalHeadMovement * seekTimePerCylinder;

  const totalWaitingTime = requestSteps.reduce((sum, s) => sum + (s.waitingTime || 0), 0);
  const totalResponseTime = requestSteps.reduce((sum, s) => sum + (s.responseTime || 0), 0);
  const totalExecutionTime = executionSequence.reduce(
    (maxTime, s) => Math.max(maxTime, s.completionTime || 0),
    0
  );

  const averageWaitingTime = totalWaitingTime / count;
  const averageResponseTime = totalResponseTime / count;
  const throughput =
    totalExecutionTime > 0 ? (requestSteps.length / totalExecutionTime) * 1000 : 0;

  return {
    algorithm,
    algorithmName,
    originalQueue,
    executionSequence,
    headPath,
    totalHeadMovement,
    averageSeekDistance: Number(averageSeekDistance.toFixed(2)),
    averageSeekTime: Number(averageSeekTime.toFixed(4)),
    totalSeekTime: Number(totalSeekTime.toFixed(4)),
    averageWaitingTime: Number(averageWaitingTime.toFixed(2)),
    averageResponseTime: Number(averageResponseTime.toFixed(2)),
    totalExecutionTime: Number(totalExecutionTime.toFixed(2)),
    throughput: Number(throughput.toFixed(2)),
    requestCount: requestSteps.length,
  };
}
