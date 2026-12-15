import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export function SimulationCharts({ result, diskConfig }) {
  if (!result) return null;

  const trajectoryData = result.headPath.map((cyl, idx) => ({
    step: idx === 0 ? 'Start' : `S${idx}`,
    cylinder: cyl,
  }));

  const timelineData = result.executionSequence
    .filter((s) => !s.isBoundaryHop)
    .map((s) => ({
      name: s.id,
      cylinder: s.cylinder,
      waitingTime: s.waitingTime,
      serviceTime: Number((s.responseTime - s.waitingTime).toFixed(2)),
    }));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Cylinder Movement Graph */}
      <section className="lab-card p-5">
        <div className="mb-3">
          <h4 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
            Cylinder Movement Graph ({result.algorithm})
          </h4>
          <p className="text-xs text-olive-500 dark:text-olive-400">
            Disk head trajectory from cylinder {result.headPath[0]} across {result.executionSequence.length} moves
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trajectoryData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D5CCB9" opacity={0.5} />
              <XAxis dataKey="step" tick={{ fontSize: 11 }} stroke="#75906A" />
              <YAxis
                domain={[Number(diskConfig.minCylinder), Number(diskConfig.maxCylinder)]}
                tick={{ fontSize: 11 }}
                stroke="#75906A"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FAF8F4',
                  borderColor: '#D5CCB9',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#1D241B',
                }}
              />
              <Line
                type="monotone"
                dataKey="cylinder"
                name="Head Cylinder"
                stroke="#3D4D39"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#3D4D39' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Request Execution Timeline */}
      <section className="lab-card p-5">
        <div className="mb-3">
          <h4 className="text-sm font-semibold text-olive-900 dark:text-sand-50">
            Request Execution Timeline (ms)
          </h4>
          <p className="text-xs text-olive-500 dark:text-olive-400">
            Waiting time vs seek &amp; service time per I/O request
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timelineData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#D5CCB9" opacity={0.5} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#75906A" />
              <YAxis tick={{ fontSize: 11 }} stroke="#75906A" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FAF8F4',
                  borderColor: '#D5CCB9',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#1D241B',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="waitingTime" name="Waiting Time (ms)" stackId="a" fill="#B8AC94" />
              <Bar dataKey="serviceTime" name="Seek & Service (ms)" stackId="a" fill="#3D4D39" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
