/**
 * Application-level fairness and performance analysis using Jain's Fairness Index.
 *
 * Jain's Fairness Index: J(x) = (sum(x_i))^2 / (n * sum(x_i^2))
 * Ranges from 1/n (worst-case unfairness) to 1.0 (perfectly fair distribution).
 */

export function calculateJainsFairnessIndex(values) {
  if (!Array.isArray(values) || values.length === 0) return 1;
  const n = values.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  const sumSquares = values.reduce((acc, v) => acc + v * v, 0);
  if (sumSquares === 0) return 1;
  return Number(((sum * sum) / (n * sumSquares)).toFixed(4));
}

export function getPriorityLabel(priority) {
  if (typeof priority === 'string') {
    const p = priority.toLowerCase();
    if (p === 'high') return 'High';
    if (p === 'low') return 'Low';
    return 'Medium';
  }
  const num = Number(priority);
  if (num >= 4) return 'High';
  if (num <= 2) return 'Low';
  return 'Medium';
}

export function normalizePriorityValue(priority) {
  if (typeof priority === 'string') {
    const p = priority.toLowerCase();
    if (p === 'high') return 5;
    if (p === 'low') return 1;
    return 3;
  }
  const num = Number(priority);
  return Number.isFinite(num) ? Math.max(1, Math.min(5, num)) : 3;
}

export function computeApplicationFairness(result, applications = []) {
  if (!result || !Array.isArray(result.executionSequence)) {
    return { appMetrics: [], jainsRequestFairness: 1, jainsResponseFairness: 1, overallFairnessScore: 100 };
  }

  const requestSteps = result.executionSequence.filter((s) => !s.isBoundaryHop);
  const totalRequestsServed = requestSteps.length || 1;
  const appMap = new Map();

  // Initialize from configured applications so idle apps are also visible
  applications.forEach((app) => {
    appMap.set(app.id, {
      appId: app.id,
      appName: app.name,
      priority: normalizePriorityValue(app.priority),
      priorityLabel: getPriorityLabel(app.priority),
      configuredRequests: Number(app.requestCount) || 0,
      requestsServed: 0,
      totalHeadMovement: 0,
      totalWaitingTime: 0,
      totalResponseTime: 0,
      completionTime: 0,
    });
  });

  requestSteps.forEach((step) => {
    const key = step.appId || 'SYS-01';
    if (!appMap.has(key)) {
      appMap.set(key, {
        appId: key,
        appName: key,
        priority: normalizePriorityValue(step.priority),
        priorityLabel: getPriorityLabel(step.priority),
        configuredRequests: 0,
        requestsServed: 0,
        totalHeadMovement: 0,
        totalWaitingTime: 0,
        totalResponseTime: 0,
        completionTime: 0,
      });
    }
    const entry = appMap.get(key);
    entry.requestsServed += 1;
    entry.totalHeadMovement += step.seekDistance || 0;
    entry.totalWaitingTime += step.waitingTime || 0;
    entry.totalResponseTime += step.responseTime || 0;
    entry.completionTime = Math.max(entry.completionTime, step.completionTime || 0);
  });

  const appMetrics = Array.from(appMap.values()).map((entry) => {
    const served = entry.requestsServed;
    const avgWait = served > 0 ? entry.totalWaitingTime / served : 0;
    const avgResp = served > 0 ? entry.totalResponseTime / served : 0;
    const sharePct = (served / totalRequestsServed) * 100;
    const status =
      served === 0
        ? 'Idle'
        : entry.configuredRequests > 0 && served < entry.configuredRequests
          ? 'Partial'
          : 'Completed';

    return {
      appId: entry.appId,
      appName: entry.appName,
      priority: entry.priority,
      priorityLabel: entry.priorityLabel,
      requestsServed: served,
      totalHeadMovement: entry.totalHeadMovement,
      averageWaitingTime: Number(avgWait.toFixed(2)),
      averageResponseTime: Number(avgResp.toFixed(2)),
      completionTime: Number(entry.completionTime.toFixed(2)),
      resourceSharePct: Number(sharePct.toFixed(1)),
      completionStatus: status,
    };
  });

  const activeApps = appMetrics.filter((a) => a.requestsServed > 0);
  const jainsRequestFairness = calculateJainsFairnessIndex(
    activeApps.map((a) => a.requestsServed)
  );
  const jainsResponseFairness = calculateJainsFairnessIndex(
    activeApps.map((a) => (a.averageResponseTime > 0 ? 1 / a.averageResponseTime : 1))
  );
  const overallFairnessScore = Number(
    (((jainsRequestFairness + jainsResponseFairness) / 2) * 100).toFixed(1)
  );

  return {
    appMetrics,
    jainsRequestFairness,
    jainsResponseFairness,
    overallFairnessScore,
  };
}
