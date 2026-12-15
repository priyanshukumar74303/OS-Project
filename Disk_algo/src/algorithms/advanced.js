import { runSweepAlgorithm } from './sweep';

export function runSCAN(requests, diskConfig) {
  return runSweepAlgorithm({
    algorithm: 'SCAN',
    algorithmName: 'SCAN (Elevator)',
    requests,
    diskConfig,
    circular: false,
    hitBoundary: true,
  });
}

export function runCSCAN(requests, diskConfig) {
  return runSweepAlgorithm({
    algorithm: 'C-SCAN',
    algorithmName: 'Circular SCAN',
    requests,
    diskConfig,
    circular: true,
    hitBoundary: true,
  });
}

export function runLOOK(requests, diskConfig) {
  return runSweepAlgorithm({
    algorithm: 'LOOK',
    algorithmName: 'LOOK',
    requests,
    diskConfig,
    circular: false,
    hitBoundary: false,
  });
}

export function runCLOOK(requests, diskConfig) {
  return runSweepAlgorithm({
    algorithm: 'C-LOOK',
    algorithmName: 'Circular LOOK',
    requests,
    diskConfig,
    circular: true,
    hitBoundary: false,
  });
}
