import { describe, it, expect } from 'vitest';
import { runFCFS, runSSTF, runAlgorithm } from '../algorithms';

const baseConfig = {
  totalCylinders: 200,
  minCylinder: 0,
  maxCylinder: 199,
  initialHead: 53,
  rpm: 7200,
  seekTimePerCylinder: 0.1,
  transferRate: 150,
  queueSize: 8,
};

function makeQueue(cylinders) {
  return cylinders.map((cyl, idx) => ({
    id: `REQ-${String(idx + 1).padStart(3, '0')}`,
    appId: 'APP-01',
    cylinder: cyl,
    arrivalTime: 0,
    priority: 3,
    type: 'Read',
  }));
}

describe('Phase 1 Algorithms: FCFS & SSTF', () => {
  it('computes classic FCFS sequence and total head movement (640)', () => {
    const queue = makeQueue([98, 183, 37, 122, 14, 124, 65, 67]);
    const result = runFCFS(queue, baseConfig);

    expect(result.headPath).toEqual([53, 98, 183, 37, 122, 14, 124, 65, 67]);
    expect(result.totalHeadMovement).toBe(640);
    expect(result.averageSeekDistance).toBe(80);
    expect(result.averageSeekTime).toBe(8);
  });

  it('computes classic SSTF sequence and total head movement (236)', () => {
    const queue = makeQueue([98, 183, 37, 122, 14, 124, 65, 67]);
    const result = runSSTF(queue, baseConfig);

    expect(result.headPath).toEqual([53, 65, 67, 37, 14, 98, 122, 124, 183]);
    expect(result.totalHeadMovement).toBe(236);
    expect(result.averageSeekDistance).toBe(29.5);
    expect(result.averageSeekTime).toBe(2.95);
  });

  it('respects staggered arrival times in FCFS and SSTF', () => {
    const queue = [
      { id: 'REQ-001', appId: 'A1', cylinder: 150, arrivalTime: 10, priority: 3, type: 'Read' },
      { id: 'REQ-002', appId: 'A1', cylinder: 55, arrivalTime: 0, priority: 3, type: 'Read' },
      { id: 'REQ-003', appId: 'A2', cylinder: 60, arrivalTime: 0, priority: 3, type: 'Write' },
    ];

    const fcfs = runFCFS(queue, baseConfig);
    expect(fcfs.headPath).toEqual([53, 55, 60, 150]);
    expect(fcfs.totalHeadMovement).toBe(97);

    const sstf = runSSTF(queue, baseConfig);
    expect(sstf.headPath).toEqual([53, 55, 60, 150]);
    expect(sstf.totalHeadMovement).toBe(97);
  });

  it('handles zero head movement and single-request edge case', () => {
    const queue = makeQueue([53]);
    const fcfs = runFCFS(queue, baseConfig);
    const sstf = runSSTF(queue, baseConfig);

    expect(fcfs.totalHeadMovement).toBe(0);
    expect(fcfs.averageSeekDistance).toBe(0);
    expect(sstf.totalHeadMovement).toBe(0);
  });

  it('handles boundary cylinders (0 and 199)', () => {
    const queue = makeQueue([0, 199]);
    const fcfs = runFCFS(queue, baseConfig);
    expect(fcfs.totalHeadMovement).toBe(53 + 199);

    const sstf = runSSTF(queue, baseConfig);
    expect(sstf.headPath).toEqual([53, 0, 199]);
    expect(sstf.totalHeadMovement).toBe(252);
  });

  it('throws an error on empty request queue or unknown algorithm', () => {
    expect(() => runFCFS([], baseConfig)).toThrow();
    expect(() => runSSTF([], baseConfig)).toThrow();
    expect(() => runAlgorithm('UNKNOWN_ALGO', makeQueue([10]), baseConfig)).toThrow();
  });
});
