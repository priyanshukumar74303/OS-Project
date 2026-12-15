import { runAllAlgorithms } from '../algorithms';
import { computeApplicationFairness } from './fairness';

/**
 * Transparent Rule-Based Adaptive Scheduling Recommendation Engine.
 * Analyzes workload distribution, request count, priorities, and algorithm results
 * to recommend an appropriate scheduling policy (not an ML black-box).
 */
export function recommendAlgorithm(requests, diskConfig, applications = [], precomputedResults = null) {
  if (!Array.isArray(requests) || requests.length === 0) {
    return null;
  }

  const allResults = precomputedResults || runAllAlgorithms(requests, diskConfig);
  const fcfs = allResults.find((r) => r.algorithm === 'FCFS') || allResults[0];

  const minCyl = Number(diskConfig.minCylinder);
  const maxCyl = Number(diskConfig.maxCylinder);
  const totalSpan = Math.max(1, maxCyl - minCyl);

  const cylinders = requests.map((r) => Number(r.cylinder));
  const reqMin = Math.min(...cylinders);
  const reqMax = Math.max(...cylinders);
  const spreadPct = Number((((reqMax - reqMin) / totalSpan) * 100).toFixed(1));

  // Measure sequentiality (fraction of consecutive requests within 10% of disk span)
  let sequentialPairs = 0;
  for (let i = 1; i < cylinders.length; i += 1) {
    if (Math.abs(cylinders[i] - cylinders[i - 1]) <= Math.max(5, totalSpan * 0.1)) {
      sequentialPairs += 1;
    }
  }
  const sequentialityPct =
    cylinders.length > 1
      ? Number(((sequentialPairs / (cylinders.length - 1)) * 100).toFixed(1))
      : 100;

  const uniquePriorities = new Set(requests.map((r) => r.priority)).size;
  const uniqueApps = new Set(requests.map((r) => r.appId)).size;

  // Score each algorithm based on seek efficiency, throughput, and fairness
  const scored = allResults.map((res) => {
    const fairness = computeApplicationFairness(res, applications);
    return {
      result: res,
      fairnessScore: fairness.overallFairnessScore,
    };
  });

  // Rule-based selection
  let chosenEntry;
  let reason = '';
  let advantages = [];
  let disadvantages = [];

  if (requests.length <= 3 || sequentialityPct >= 80) {
    chosenEntry = scored.find((s) => s.result.algorithm === 'FCFS') || scored[0];
    reason =
      requests.length <= 3
        ? `Small queue (${requests.length} requests) where FCFS overhead is minimal and strict arrival fairness is preserved.`
        : `High sequentiality (${sequentialityPct}% adjacent requests) means FCFS already achieves near-optimal head movement without reordering.`;
    advantages = ['Zero starvation', 'Preserves exact arrival order', 'Negligible scheduling overhead'];
    disadvantages = ['Does not optimize scattered seeks if random traffic increases'];
  } else if (spreadPct <= 35 && uniqueApps <= 1) {
    chosenEntry = scored.find((s) => s.result.algorithm === 'SSTF') || scored[0];
    reason = `Requests are tightly clustered (${spreadPct}% of disk span) for a single workload, making SSTF ideal for minimizing seek distance.`;
    advantages = ['Minimal average seek time on clustered cylinders', 'High local throughput'];
    disadvantages = ['Risk of starvation if distant cylinder requests arrive continuously'];
  } else if (uniqueApps > 1 || spreadPct >= 65) {
    // Prefer C-LOOK or LOOK for wide/multi-app workloads
    const clook = scored.find((s) => s.result.algorithm === 'C-LOOK');
    const look = scored.find((s) => s.result.algorithm === 'LOOK');
    chosenEntry =
      clook && look && clook.fairnessScore >= look.fairnessScore ? clook : look || scored[0];
    reason = `Wide cylinder spread (${spreadPct}% of disk) across ${uniqueApps} application(s) benefits from ${chosenEntry.result.algorithm}, which avoids wasted boundary seeks while preventing starvation.`;
    advantages = [
      'Prevents starvation across distant cylinders',
      'Avoids unnecessary seeks to empty disk boundaries',
      'Balanced waiting times across applications',
    ];
    disadvantages = ['Slightly higher total movement than SSTF on tightly clustered bursts'];
  } else {
    // Pick best overall seek-efficient sweep/SSTF
    const sortedByMovement = [...scored].sort(
      (a, b) => a.result.totalHeadMovement - b.result.totalHeadMovement
    );
    chosenEntry = sortedByMovement[0];
    reason = `${chosenEntry.result.algorithm} achieves the lowest total head movement (${chosenEntry.result.totalHeadMovement} cylinders) and highest throughput (${chosenEntry.result.throughput} req/s) for this ${requests.length}-request workload.`;
    advantages = ['Lowest total head movement for this distribution', 'Improved I/O throughput'];
    disadvantages = ['May reorder requests relative to arrival order'];
  }

  const rec = chosenEntry.result;
  const headMovementSaved = fcfs.totalHeadMovement - rec.totalHeadMovement;
  const seekTimeSavedMs = Number((fcfs.totalSeekTime - rec.totalSeekTime).toFixed(2));
  const throughputGainPct =
    fcfs.throughput > 0
      ? Number((((rec.throughput - fcfs.throughput) / fcfs.throughput) * 100).toFixed(1))
      : 0;

  return {
    recommendedAlgorithm: rec.algorithm,
    recommendedName: rec.algorithmName,
    reason,
    advantages,
    disadvantages,
    fairnessScore: chosenEntry.fairnessScore,
    vsFcfs: {
      headMovementSaved,
      seekTimeSavedMs,
      throughputGainPct,
    },
    workloadProfile: {
      requestCount: requests.length,
      spreadPct,
      sequentialityPct,
      uniqueApps,
      uniquePriorities,
    },
  };
}
