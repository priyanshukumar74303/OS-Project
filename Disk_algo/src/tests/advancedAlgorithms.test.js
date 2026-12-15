import { describe, it, expect } from 'vitest';
import {
  runSCAN,
  runCSCAN,
  runLOOK,
  runCLOOK,
  runAllAlgorithms,
} from '../algorithms';

const baseConfig = {
  totalCylinders: 200,
  minCylinder: 0,
  maxCylinder: 199,
  initialHead: 53,
  direction: 'right',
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

describe('Phase 2 Algorithms: SCAN, C-SCAN, LOOK, C-LOOK', () => {
  const classicCyls = [98, 183, 37, 122, 14, 124, 65, 67];

  it('computes SCAN (Right) and SCAN (Left) accurately', () => {
    const scanRight = runSCAN(makeQueue(classicCyls), { ...baseConfig, direction: 'right' });
    expect(scanRight.headPath).toEqual([53, 65, 67, 98, 122, 124, 183, 199, 37, 14]);
    expect(scanRight.totalHeadMovement).toBe(331);

    const scanLeft = runSCAN(makeQueue(classicCyls), { ...baseConfig, direction: 'left' });
    expect(scanLeft.headPath).toEqual([53, 37, 14, 0, 65, 67, 98, 122, 124, 183]);
    expect(scanLeft.totalHeadMovement).toBe(236);
  });

  it('computes C-SCAN (Right) and C-SCAN (Left) accurately', () => {
    const cscanRight = runCSCAN(makeQueue(classicCyls), { ...baseConfig, direction: 'right' });
    expect(cscanRight.headPath).toEqual([53, 65, 67, 98, 122, 124, 183, 199, 0, 14, 37]);
    expect(cscanRight.totalHeadMovement).toBe(382);

    const cscanLeft = runCSCAN(makeQueue(classicCyls), { ...baseConfig, direction: 'left' });
    expect(cscanLeft.headPath).toEqual([53, 37, 14, 0, 199, 183, 124, 122, 98, 67, 65]);
    expect(cscanLeft.totalHeadMovement).toBe(386);
  });

  it('computes LOOK (Right) and LOOK (Left) without unnecessary boundary seeks', () => {
    const lookRight = runLOOK(makeQueue(classicCyls), { ...baseConfig, direction: 'right' });
    expect(lookRight.headPath).toEqual([53, 65, 67, 98, 122, 124, 183, 37, 14]);
    expect(lookRight.totalHeadMovement).toBe(299);

    const lookLeft = runLOOK(makeQueue(classicCyls), { ...baseConfig, direction: 'left' });
    expect(lookLeft.headPath).toEqual([53, 37, 14, 65, 67, 98, 122, 124, 183]);
    expect(lookLeft.totalHeadMovement).toBe(208);
  });

  it('computes C-LOOK (Right) and C-LOOK (Left) accurately', () => {
    const clookRight = runCLOOK(makeQueue(classicCyls), { ...baseConfig, direction: 'right' });
    expect(clookRight.headPath).toEqual([53, 65, 67, 98, 122, 124, 183, 14, 37]);
    expect(clookRight.totalHeadMovement).toBe(322);

    const clookLeft = runCLOOK(makeQueue(classicCyls), { ...baseConfig, direction: 'left' });
    expect(clookLeft.headPath).toEqual([53, 37, 14, 183, 124, 122, 98, 67, 65]);
    expect(clookLeft.totalHeadMovement).toBe(326);
  });

  it('handles duplicate cylinder requests and computes all 7 extended metrics', () => {
    const dupQueue = makeQueue([65, 65, 100]);
    const results = runAllAlgorithms(dupQueue, baseConfig);

    expect(results).toHaveLength(6);
    results.forEach((res) => {
      expect(res.requestCount).toBe(3);
      expect(res.averageWaitingTime).toBeGreaterThanOrEqual(0);
      expect(res.averageResponseTime).toBeGreaterThan(0);
      expect(res.totalExecutionTime).toBeGreaterThan(0);
      expect(res.throughput).toBeGreaterThan(0);
    });
  });

  it('throws on empty queue for all Phase 2 algorithms', () => {
    expect(() => runSCAN([], baseConfig)).toThrow();
    expect(() => runCSCAN([], baseConfig)).toThrow();
    expect(() => runLOOK([], baseConfig)).toThrow();
    expect(() => runCLOOK([], baseConfig)).toThrow();
  });
});
