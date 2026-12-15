import { describe, it, expect } from 'vitest';
import {
  generateRandomRequests,
  generateSequentialRequests,
  generateMultiAppRequests,
} from '../utils/requestGenerator';

const diskConfig = {
  totalCylinders: 200,
  minCylinder: 0,
  maxCylinder: 199,
  initialHead: 53,
  queueSize: 10,
};

describe('Request Generator', () => {
  it('generates random requests within disk cylinder bounds', () => {
    const reqs = generateRandomRequests(12, diskConfig);
    expect(reqs).toHaveLength(12);
    reqs.forEach((r) => {
      expect(r.cylinder).toBeGreaterThanOrEqual(0);
      expect(r.cylinder).toBeLessThanOrEqual(199);
    });
  });

  it('generates sequential requests within disk cylinder bounds', () => {
    const reqs = generateSequentialRequests(8, diskConfig, { startCylinder: 10, step: 5 });
    expect(reqs).toHaveLength(8);
    expect(reqs.map((r) => r.cylinder)).toEqual([10, 15, 20, 25, 30, 35, 40, 45]);
  });

  it('generates multi-application workloads respecting queue limit', () => {
    const apps = [
      { id: 'A1', requestCount: 6, priority: 5, accessPattern: 'Random', requestType: 'Read' },
      { id: 'A2', requestCount: 6, priority: 2, accessPattern: 'Sequential', requestType: 'Write' },
    ];
    const reqs = generateMultiAppRequests(apps, diskConfig, { maxQueueSize: 10 });
    expect(reqs).toHaveLength(10);
    expect(reqs.every((r) => r.id.startsWith('REQ-'))).toBe(true);
  });
});
