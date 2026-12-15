import { describe, it, expect, beforeEach } from 'vitest';
import { runPriorityAgedScheduler } from '../algorithms/priorityScheduler';
import { calculateJainsFairnessIndex, computeApplicationFairness } from '../utils/fairness';
import { recommendAlgorithm } from '../utils/recommender';
import { buildSimulationCsv, buildAppMetricsCsv } from '../utils/csvExport';
import {
  loadSimulationHistory,
  saveSimulationRecord,
  clearSimulationHistory,
} from '../utils/storage';

const diskConfig = {
  totalCylinders: 200,
  minCylinder: 0,
  maxCylinder: 199,
  initialHead: 53,
  direction: 'right',
  rpm: 7200,
  seekTimePerCylinder: 0.1,
  transferRate: 150,
  queueSize: 10,
};

describe('Phase 3: Multi-App Priority, Aging, Fairness, Recommender, CSV & History', () => {
  beforeEach(() => {
    const store = new Map();
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };
  });

  it('schedules high-priority requests first while preventing starvation via aging', () => {
    const requests = [
      { id: 'R1', appId: 'LOW-APP', cylinder: 10, arrivalTime: 0, priority: 1, type: 'Read' },
      { id: 'R2', appId: 'HIGH-1', cylinder: 60, arrivalTime: 0, priority: 5, type: 'Read' },
      { id: 'R3', appId: 'HIGH-2', cylinder: 70, arrivalTime: 0, priority: 5, type: 'Read' },
      { id: 'R4', appId: 'HIGH-3', cylinder: 80, arrivalTime: 0, priority: 5, type: 'Read' },
      { id: 'R5', appId: 'HIGH-4', cylinder: 90, arrivalTime: 0, priority: 5, type: 'Read' },
      { id: 'R6', appId: 'HIGH-5', cylinder: 100, arrivalTime: 0, priority: 5, type: 'Read' },
    ];

    const res = runPriorityAgedScheduler(requests, diskConfig, { agingInterval: 1 });
    expect(res.requestCount).toBe(6);
    // High priority served first
    expect(res.executionSequence[0].priority).toBe(5);
    // Low priority request must be served and have received an aging boost
    const lowStep = res.executionSequence.find((s) => s.id === 'R1');
    expect(lowStep).toBeDefined();
    expect(lowStep.agedBoost).toBeGreaterThan(0);
    expect(res.agedSelections).toBeGreaterThan(0);
  });

  it('calculates Jain Fairness Index accurately', () => {
    expect(calculateJainsFairnessIndex([4, 4, 4])).toBe(1);
    const skewed = calculateJainsFairnessIndex([10, 1, 1]);
    expect(skewed).toBeLessThan(0.6);
    expect(skewed).toBeGreaterThan(0.3);
  });

  it('computes application-level fairness breakdown', () => {
    const apps = [
      { id: 'A1', name: 'Browser', priority: 3, requestCount: 2 },
      { id: 'A2', name: 'Database', priority: 5, requestCount: 2 },
    ];
    const reqs = [
      { id: 'R1', appId: 'A1', cylinder: 40, arrivalTime: 0, priority: 3, type: 'Read' },
      { id: 'R2', appId: 'A1', cylinder: 45, arrivalTime: 0, priority: 3, type: 'Read' },
      { id: 'R3', appId: 'A2', cylinder: 120, arrivalTime: 0, priority: 5, type: 'Write' },
      { id: 'R4', appId: 'A2', cylinder: 130, arrivalTime: 0, priority: 5, type: 'Write' },
    ];
    const result = runPriorityAgedScheduler(reqs, diskConfig, { agingInterval: 2 });
    const fairness = computeApplicationFairness(result, apps);

    expect(fairness.appMetrics).toHaveLength(2);
    expect(fairness.jainsRequestFairness).toBe(1);
    expect(fairness.overallFairnessScore).toBeGreaterThan(0);
  });

  it('generates transparent rule-based algorithm recommendations', () => {
    const reqs = [98, 183, 37, 122, 14, 124, 65, 67].map((cyl, idx) => ({
      id: `REQ-${idx + 1}`,
      appId: idx % 2 === 0 ? 'APP-1' : 'APP-2',
      cylinder: cyl,
      arrivalTime: 0,
      priority: 3,
      type: 'Read',
    }));

    const rec = recommendAlgorithm(reqs, diskConfig);
    expect(['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK', 'C-LOOK']).toContain(
      rec.recommendedAlgorithm
    );
    expect(rec.reason.length).toBeGreaterThan(10);
    expect(rec.advantages.length).toBeGreaterThan(0);
    expect(rec.vsFcfs).toBeDefined();
  });

  it('exports valid CSV for simulation and application metrics', () => {
    const reqs = [
      { id: 'R1', appId: 'A1', cylinder: 60, arrivalTime: 0, priority: 3, type: 'Read' },
      { id: 'R2', appId: 'A2', cylinder: 100, arrivalTime: 0, priority: 5, type: 'Write' },
    ];
    const res = runPriorityAgedScheduler(reqs, diskConfig);
    const fairness = computeApplicationFairness(res, []);
    const simCsv = buildSimulationCsv(res, fairness.appMetrics);
    const appCsv = buildAppMetricsCsv(fairness.appMetrics);

    expect(simCsv).toContain('SECTION,KEY,VALUE');
    expect(simCsv).toContain('Step,Request ID,App ID');
    expect(appCsv).toContain('App ID,App Name,Priority');
  });

  it('persists and clears simulation history in localStorage', () => {
    expect(loadSimulationHistory()).toEqual([]);
    saveSimulationRecord({ id: 'SIM-1', algorithm: 'FCFS', totalHeadMovement: 100 });
    saveSimulationRecord({ id: 'SIM-2', algorithm: 'SSTF', totalHeadMovement: 50 });

    const loaded = loadSimulationHistory();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].id).toBe('SIM-2');

    clearSimulationHistory();
    expect(loadSimulationHistory()).toEqual([]);
  });
});
