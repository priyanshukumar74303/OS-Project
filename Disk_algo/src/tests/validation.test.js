import { describe, it, expect } from 'vitest';
import {
  validateDiskConfig,
  validateApplication,
  validateRequest,
  parseCylinderList,
} from '../utils/validation';

const validDisk = {
  totalCylinders: 200,
  minCylinder: 0,
  maxCylinder: 199,
  initialHead: 53,
  rpm: 7200,
  seekTimePerCylinder: 0.1,
  transferRate: 150,
  queueSize: 10,
};

describe('Input Validation Utilities', () => {
  it('accepts a valid disk configuration', () => {
    const res = validateDiskConfig(validDisk);
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});
  });

  it('rejects out-of-bounds initialHead and invalid cylinder bounds', () => {
    const res = validateDiskConfig({
      ...validDisk,
      initialHead: 250,
      maxCylinder: 200,
      rpm: -100,
    });
    expect(res.valid).toBe(false);
    expect(res.errors.initialHead).toBeDefined();
    expect(res.errors.maxCylinder).toBeDefined();
    expect(res.errors.rpm).toBeDefined();
  });

  it('validates application uniqueness and fields', () => {
    const existing = [{ id: 'APP-01', name: 'Logger' }];
    const dup = validateApplication(
      {
        id: 'app-01',
        name: 'Database',
        requestCount: 5,
        priority: 3,
        accessPattern: 'Random',
        requestType: 'Read',
      },
      existing
    );
    expect(dup.valid).toBe(false);
    expect(dup.errors.id).toBeDefined();

    const ok = validateApplication(
      {
        id: 'APP-02',
        name: 'Database',
        requestCount: 5,
        priority: 4,
        accessPattern: 'Sequential',
        requestType: 'Mixed',
      },
      existing
    );
    expect(ok.valid).toBe(true);
  });

  it('validates single requests and bulk cylinder lists', () => {
    expect(
      validateRequest(
        { cylinder: 199, arrivalTime: 0, appId: 'APP-01', type: 'Read', priority: 3 },
        validDisk
      ).valid
    ).toBe(true);

    expect(
      validateRequest(
        { cylinder: 200, arrivalTime: -1, appId: 'APP-01', type: 'Read', priority: 3 },
        validDisk
      ).valid
    ).toBe(false);

    const parsedOk = parseCylinderList('10, 50 120;199', validDisk);
    expect(parsedOk.valid).toBe(true);
    expect(parsedOk.cylinders).toEqual([10, 50, 120, 199]);

    const parsedBad = parseCylinderList('10, abc, 50', validDisk);
    expect(parsedBad.valid).toBe(false);

    const parsedOutOfRange = parseCylinderList('10, 250', validDisk);
    expect(parsedOutOfRange.valid).toBe(false);
  });
});
