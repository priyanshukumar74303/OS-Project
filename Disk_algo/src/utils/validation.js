/**
 * Input validation utilities for DiskLab Phase 1.
 */

export function validateDiskConfig(config) {
  const errors = {};

  const totalCylinders = Number(config.totalCylinders);
  const minCylinder = Number(config.minCylinder);
  const maxCylinder = Number(config.maxCylinder);
  const initialHead = Number(config.initialHead);
  const rpm = Number(config.rpm);
  const seekTimePerCylinder = Number(config.seekTimePerCylinder);
  const transferRate = Number(config.transferRate);
  const queueSize = Number(config.queueSize);

  if (!Number.isInteger(totalCylinders) || totalCylinders < 10 || totalCylinders > 10000) {
    errors.totalCylinders = 'Total cylinders must be an integer between 10 and 10,000.';
  }

  if (!Number.isInteger(minCylinder) || minCylinder < 0) {
    errors.minCylinder = 'Minimum cylinder must be an integer >= 0.';
  }

  if (!Number.isInteger(maxCylinder) || maxCylinder <= minCylinder) {
    errors.maxCylinder = 'Maximum cylinder must be greater than minimum cylinder.';
  } else if (Number.isInteger(totalCylinders) && maxCylinder >= totalCylinders) {
    errors.maxCylinder = `Maximum cylinder must be less than total cylinders (${totalCylinders}).`;
  }

  if (
    !Number.isInteger(initialHead) ||
    (Number.isInteger(minCylinder) && initialHead < minCylinder) ||
    (Number.isInteger(maxCylinder) && initialHead > maxCylinder)
  ) {
    errors.initialHead = `Initial head must be an integer between ${minCylinder} and ${maxCylinder}.`;
  }

  if (!Number.isFinite(rpm) || rpm <= 0 || rpm > 50000) {
    errors.rpm = 'Disk RPM must be a positive number up to 50,000.';
  }

  if (!Number.isFinite(seekTimePerCylinder) || seekTimePerCylinder <= 0 || seekTimePerCylinder > 100) {
    errors.seekTimePerCylinder = 'Average seek time per cylinder must be between 0.001 and 100 ms.';
  }

  if (!Number.isFinite(transferRate) || transferRate <= 0 || transferRate > 10000) {
    errors.transferRate = 'Transfer rate must be a positive number up to 10,000 MB/s.';
  }

  if (!Number.isInteger(queueSize) || queueSize < 1 || queueSize > 200) {
    errors.queueSize = 'Request queue size must be an integer between 1 and 200.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateApplication(app, existingApps = [], editingId = null) {
  const errors = {};
  const name = (app.name ?? '').trim();
  const id = (app.id ?? '').trim();
  const requestCount = Number(app.requestCount);
  const priority = Number(app.priority);

  if (name.length < 2 || name.length > 40) {
    errors.name = 'Application name must be between 2 and 40 characters.';
  }

  if (!/^[A-Za-z0-9_-]{2,20}$/.test(id)) {
    errors.id = 'App ID must be 2-20 characters (letters, numbers, - or _).';
  } else {
    const duplicate = existingApps.some(
      (existing) => existing.id.toLowerCase() === id.toLowerCase() && existing.id !== editingId
    );
    if (duplicate) {
      errors.id = `Application ID "${id}" already exists.`;
    }
  }

  if (!Number.isInteger(requestCount) || requestCount < 1 || requestCount > 100) {
    errors.requestCount = 'Number of requests must be an integer between 1 and 100.';
  }

  if (!Number.isInteger(priority) || priority < 1 || priority > 5) {
    errors.priority = 'Priority must be an integer between 1 (lowest) and 5 (highest).';
  }

  if (!['Random', 'Sequential'].includes(app.accessPattern)) {
    errors.accessPattern = 'Access pattern must be Random or Sequential.';
  }

  if (!['Read', 'Write', 'Mixed'].includes(app.requestType)) {
    errors.requestType = 'Request type must be Read, Write, or Mixed.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRequest(req, diskConfig) {
  const errors = {};
  const cylinder = Number(req.cylinder);
  const arrivalTime = Number(req.arrivalTime);
  const priority = Number(req.priority);

  if (
    !Number.isInteger(cylinder) ||
    cylinder < diskConfig.minCylinder ||
    cylinder > diskConfig.maxCylinder
  ) {
    errors.cylinder = `Cylinder must be an integer between ${diskConfig.minCylinder} and ${diskConfig.maxCylinder}.`;
  }

  if (!Number.isFinite(arrivalTime) || arrivalTime < 0) {
    errors.arrivalTime = 'Arrival time must be a non-negative number.';
  }

  if (!req.appId || !String(req.appId).trim()) {
    errors.appId = 'Application ID is required.';
  }

  if (!['Read', 'Write'].includes(req.type)) {
    errors.type = 'Request type must be Read or Write.';
  }

  if (!Number.isInteger(priority) || priority < 1 || priority > 5) {
    errors.priority = 'Priority must be between 1 and 5.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseCylinderList(rawInput, diskConfig) {
  const trimmed = (rawInput ?? '').trim();
  if (!trimmed) {
    return { valid: false, cylinders: [], error: 'Enter at least one cylinder number.' };
  }

  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  const cylinders = [];

  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return {
        valid: false,
        cylinders: [],
        error: `"${token}" is not a valid integer cylinder number.`,
      };
    }
    const num = Number(token);
    if (num < diskConfig.minCylinder || num > diskConfig.maxCylinder) {
      return {
        valid: false,
        cylinders: [],
        error: `Cylinder ${num} is outside valid bounds [${diskConfig.minCylinder}, ${diskConfig.maxCylinder}].`,
      };
    }
    cylinders.push(num);
  }

  return { valid: true, cylinders, error: null };
}
