import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl text-sm">
      <div className="font-semibold text-white mb-2">KYC Level {label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 text-gray-300">
          <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span>{p.name}:</span>
          <span className="text-white font-medium">
            {p.dataKey === 'gmvK' ? `$${p.value.toFixed(1)}K` : p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function KYCLevelChart({ data, onDrillDown }) {
  const chartData = useMemo(() => {
    return [0, 1, 2].map(level => {
      const txns = data.filter(t => t.kycLevel === level);
      const count = txns.length;
      const gmv = txns.reduce((s, t) => s + t.amount, 0);
      return {
        level: String(level),
        count,
        gmvK: Math.round(gmv / 1000 * 10) / 10,
      };
    });
  }, [data]);

  const handleClick = (barData) => {
    if (barData && barData.activeLabel !== undefined) {
      onDrillDown({ type: 'kycLevel', value: Number(barData.activeLabel) });
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <h3 className="text-base font-semibold text-white mb-1">KYC Level Distribution</h3>
      <p className="text-xs text-gray-500 mb-4">Click a bar to drill down</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} onClick={handleClick} style={{ cursor: 'pointer' }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis
            dataKey="level"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
            tickFormatter={(v) => `Level ${v}`}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => {
              const labels = { count: 'Transactions', gmvK: 'GMV ($K)' };
              return <span style={{ color: '#9ca3af', fontSize: 12 }}>{labels[value] || value}</span>;
            }}
          />
          <Bar yAxisId="left" dataKey="count" fill="#3b82f6" name="count" radius={[4, 4, 0, 0]} barSize={36} />
          <Bar yAxisId="right" dataKey="gmvK" fill="#6366f1" name="gmvK" radius={[4, 4, 0, 0]} barSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
