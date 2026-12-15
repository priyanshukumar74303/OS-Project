/**
 * CSV export helpers for simulation results and application-level metrics.
 */

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildSimulationCsv(result, appMetrics = []) {
  const lines = [];
  lines.push('SECTION,KEY,VALUE');
  lines.push(`Summary,Algorithm,${escapeCsvCell(result.algorithm)}`);
  lines.push(`Summary,Requests,${result.requestCount}`);
  lines.push(`Summary,Total Head Movement (cyl),${result.totalHeadMovement}`);
  lines.push(`Summary,Average Seek Distance (cyl),${result.averageSeekDistance}`);
  lines.push(`Summary,Average Seek Time (ms),${result.averageSeekTime}`);
  lines.push(`Summary,Average Waiting Time (ms),${result.averageWaitingTime ?? 0}`);
  lines.push(`Summary,Average Response Time (ms),${result.averageResponseTime ?? 0}`);
  lines.push(`Summary,Total Execution Time (ms),${result.totalExecutionTime ?? 0}`);
  lines.push(`Summary,Throughput (req/s),${result.throughput ?? 0}`);
  lines.push('');

  lines.push('Step,Request ID,App ID,From Head,To Head,Seek Distance,Seek Time (ms),Waiting Time (ms),Response Time (ms),Type');
  (result.executionSequence || []).forEach((s) => {
    lines.push(
      [
        s.step,
        escapeCsvCell(s.id),
        escapeCsvCell(s.appId),
        s.fromHead,
        s.toHead,
        s.seekDistance,
        s.seekTime,
        s.waitingTime ?? 0,
        s.responseTime ?? 0,
        escapeCsvCell(s.isBoundaryHop ? 'Boundary' : s.type),
      ].join(',')
    );
  });

  if (appMetrics && appMetrics.length > 0) {
    lines.push('');
    lines.push('App ID,App Name,Priority,Requests Served,Total Head Movement,Avg Waiting Time (ms),Avg Response Time (ms),Completion Time (ms),Resource Share (%),Status');
    appMetrics.forEach((a) => {
      lines.push(
        [
          escapeCsvCell(a.appId),
          escapeCsvCell(a.appName),
          escapeCsvCell(a.priorityLabel),
          a.requestsServed,
          a.totalHeadMovement,
          a.averageWaitingTime,
          a.averageResponseTime,
          a.completionTime,
          a.resourceSharePct,
          escapeCsvCell(a.completionStatus),
        ].join(',')
      );
    });
  }

  return lines.join('\n');
}

export function buildAppMetricsCsv(appMetrics = []) {
  const lines = [
    'App ID,App Name,Priority,Requests Served,Total Head Movement,Avg Waiting Time (ms),Avg Response Time (ms),Completion Time (ms),Resource Share (%),Status',
  ];
  appMetrics.forEach((a) => {
    lines.push(
      [
        escapeCsvCell(a.appId),
        escapeCsvCell(a.appName),
        escapeCsvCell(a.priorityLabel),
        a.requestsServed,
        a.totalHeadMovement,
        a.averageWaitingTime,
        a.averageResponseTime,
        a.completionTime,
        a.resourceSharePct,
        escapeCsvCell(a.completionStatus),
      ].join(',')
    );
  });
  return lines.join('\n');
}

export function downloadCsv(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
