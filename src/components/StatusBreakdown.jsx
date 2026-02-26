import { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const STATUS_COLORS = {
  pending: '#6366f1',
  in_progress: '#3b82f6',
  completed: '#10b981',
  failed: '#ef4444',
  abandoned: '#f59e0b',
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
  abandoned: 'Abandoned',
};

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const { name, value, total } = payload[0].payload;
  const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl text-sm">
      <div className="font-semibold text-white mb-1">{STATUS_LABELS[name] || name}</div>
      <div className="text-gray-300">Count: <span className="text-white font-medium">{value.toLocaleString()}</span></div>
      <div className="text-gray-300">Share: <span className="text-white font-medium">{pct}%</span></div>
    </div>
  );
}

function CustomLegend({ payload }) {
  return (
    <div className="flex flex-wrap justify-center gap-3 mt-2">
      {payload.map(entry => (
        <div key={entry.value} className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-xs text-gray-400">{STATUS_LABELS[entry.value] || entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function StatusBreakdown({ data, onDrillDown }) {
  const chartData = useMemo(() => {
    const counts = {};
    for (const t of data) {
      counts[t.status] = (counts[t.status] || 0) + 1;
    }
    const total = data.length;
    return Object.entries(STATUS_COLORS).map(([status, color]) => ({
      name: status,
      value: counts[status] || 0,
      color,
      total,
    })).filter(d => d.value > 0);
  }, [data]);

  const handleClick = (entry) => {
    if (entry && entry.name) {
      onDrillDown({ type: 'status', value: entry.name });
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 h-full">
      <h3 className="text-base font-semibold text-white mb-1">Status Breakdown</h3>
      <p className="text-xs text-gray-500 mb-2">Click a slice to drill down</p>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="46%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
            onClick={handleClick}
            style={{ cursor: 'pointer' }}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
