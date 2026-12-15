import { runFCFS } from './fcfs';
import { runSSTF } from './sstf';
import { runSCAN, runCSCAN, runLOOK, runCLOOK } from './advanced';

export const ALGORITHMS = [
  {
    id: 'FCFS',
    name: 'First-Come, First-Served',
    shortName: 'FCFS',
    phase: 1,
    available: true,
    description: 'Services disk requests strictly in arrival order.',
    strengths: 'Simple, completely fair, zero starvation, and predictable ordering.',
    weaknesses: 'High total head movement and poor throughput on scattered workloads.',
  },
  {
    id: 'SSTF',
    name: 'Shortest Seek Time First',
    shortName: 'SSTF',
    phase: 1,
    available: true,
    description: 'Selects the pending request closest to the current head position.',
    strengths: 'Lowers average seek time and improves throughput over FCFS.',
    weaknesses: 'Can cause starvation for distant cylinders under heavy local traffic.',
  },
  {
    id: 'SCAN',
    name: 'SCAN (Elevator)',
    shortName: 'SCAN',
    phase: 2,
    available: true,
    description: 'Sweeps the head across the disk to the boundary and reverses direction.',
    strengths: 'Prevents starvation and delivers strong throughput under heavy loads.',
    weaknesses: 'Travels all the way to disk boundaries even with no pending requests there.',
  },
  {
    id: 'C-SCAN',
    name: 'Circular SCAN',
    shortName: 'C-SCAN',
    phase: 2,
    available: true,
    description: 'Sweeps in one direction to the boundary and returns to the start.',
    strengths: 'Provides uniform waiting times across all cylinders.',
    weaknesses: 'Long return sweep to the opposite boundary adds extra head movement.',
  },
  {
    id: 'LOOK',
    name: 'LOOK',
    shortName: 'LOOK',
    phase: 2,
    available: true,
    description: 'Sweeps to the furthest request in the current direction, then reverses.',
    strengths: 'Eliminates unnecessary boundary seeks compared to SCAN while staying starvation-free.',
    weaknesses: 'Slightly uneven wait times for cylinders near the ends vs the middle.',
  },
  {
    id: 'C-LOOK',
    name: 'Circular LOOK',
    shortName: 'C-LOOK',
    phase: 2,
    available: true,
    description: 'Sweeps to the furthest request and jumps to the furthest request on the other end.',
    strengths: 'Combines uniform wait times of C-SCAN with reduced seek waste of LOOK.',
    weaknesses: 'Return jump between extreme requests can still add seek overhead.',
  },
];

export function runAlgorithm(algorithmId, requests, diskConfig) {
  switch (algorithmId) {
    case 'FCFS':
      return runFCFS(requests, diskConfig);
    case 'SSTF':
      return runSSTF(requests, diskConfig);
    case 'SCAN':
      return runSCAN(requests, diskConfig);
    case 'C-SCAN':
      return runCSCAN(requests, diskConfig);
    case 'LOOK':
      return runLOOK(requests, diskConfig);
    case 'C-LOOK':
      return runCLOOK(requests, diskConfig);
    default:
      throw new Error(`Unknown scheduling algorithm "${algorithmId}".`);
  }
}

export function runAllAlgorithms(requests, diskConfig) {
  return ALGORITHMS.map((algo) => runAlgorithm(algo.id, requests, diskConfig));
}

export { runFCFS, runSSTF, runSCAN, runCSCAN, runLOOK, runCLOOK };
