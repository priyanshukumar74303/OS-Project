/**
 * Request generation utilities for single-pattern and multi-application workloads.
 */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function resolveRequestType(configuredType, index) {
  if (configuredType === 'Read' || configuredType === 'Write') {
    return configuredType;
  }
  return index % 2 === 0 ? 'Read' : 'Write';
}

export function generateRandomRequests(count, diskConfig, options = {}) {
  const {
    appId = 'SYS-01',
    priority = 3,
    requestType = 'Mixed',
    staggeredArrival = false,
    startId = 1,
  } = options;

  const safeCount = Math.max(1, Math.min(count, 200));
  const requests = [];

  for (let i = 0; i < safeCount; i += 1) {
    requests.push({
      id: `REQ-${String(startId + i).padStart(3, '0')}`,
      appId,
      cylinder: randomInt(diskConfig.minCylinder, diskConfig.maxCylinder),
      arrivalTime: staggeredArrival ? i * 2 : 0,
      priority,
      type: resolveRequestType(requestType, i),
    });
  }

  return requests;
}

export function generateSequentialRequests(count, diskConfig, options = {}) {
  const {
    appId = 'SYS-01',
    priority = 3,
    requestType = 'Read',
    staggeredArrival = false,
    startCylinder = null,
    step = null,
    startId = 1,
  } = options;

  const safeCount = Math.max(1, Math.min(count, 200));
  const span = diskConfig.maxCylinder - diskConfig.minCylinder + 1;
  const computedStep =
    step && step > 0 ? step : Math.max(1, Math.min(8, Math.floor(span / Math.max(safeCount, 1))));
  const baseStart =
    startCylinder !== null &&
    startCylinder >= diskConfig.minCylinder &&
    startCylinder <= diskConfig.maxCylinder
      ? startCylinder
      : diskConfig.minCylinder;

  const requests = [];
  for (let i = 0; i < safeCount; i += 1) {
    const offset = (baseStart - diskConfig.minCylinder + i * computedStep) % span;
    requests.push({
      id: `REQ-${String(startId + i).padStart(3, '0')}`,
      appId,
      cylinder: diskConfig.minCylinder + offset,
      arrivalTime: staggeredArrival ? i * 2 : 0,
      priority,
      type: resolveRequestType(requestType, i),
    });
  }

  return requests;
}

export function generateMultiAppRequests(applications, diskConfig, options = {}) {
  const { staggeredArrival = true, maxQueueSize = diskConfig.queueSize } = options;
  if (!applications || applications.length === 0) {
    return [];
  }

  const allRequests = [];
  let nextId = 1;

  applications.forEach((app, appIdx) => {
    const count = Math.max(1, Number(app.requestCount) || 1);
    const span = diskConfig.maxCylinder - diskConfig.minCylinder + 1;
    const seqStart =
      diskConfig.minCylinder + Math.floor(((appIdx * 37) % Math.max(1, span)) * 0.7);

    const appRequests =
      app.accessPattern === 'Sequential'
        ? generateSequentialRequests(count, diskConfig, {
            appId: app.id,
            priority: app.priority,
            requestType: app.requestType,
            staggeredArrival: false,
            startCylinder: seqStart,
            startId: nextId,
          })
        : generateRandomRequests(count, diskConfig, {
            appId: app.id,
            priority: app.priority,
            requestType: app.requestType,
            staggeredArrival: false,
            startId: nextId,
          });

    appRequests.forEach((req, idx) => {
      allRequests.push({
        ...req,
        arrivalTime: staggeredArrival ? idx * 3 + appIdx : 0,
      });
    });
    nextId += count;
  });

  // Sort by arrivalTime so multi-app interleaving is realistic, then cap to maxQueueSize if set
  allRequests.sort((a, b) => a.arrivalTime - b.arrivalTime);
  const limited = maxQueueSize ? allRequests.slice(0, maxQueueSize) : allRequests;

  return limited.map((req, index) => ({
    ...req,
    id: `REQ-${String(index + 1).padStart(3, '0')}`,
  }));
}
