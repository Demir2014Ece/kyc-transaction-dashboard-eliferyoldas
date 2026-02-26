import { useMemo } from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COUNTRIES = ['MX', 'CO', 'BR', 'AR', 'PE'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl text-sm">
      <div className="font-semibold text-white mb-2">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 text-gray-300">
          <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span>{p.name}:</span>
          <span className="text-white font-medium">
            {p.dataKey === 'gmvK' ? `$${p.value.toFixed(1)}K` :
             p.dataKey === 'completionRate' ? `${p.value.toFixed(1)}%` :
             p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CountryHeatmap({ data, onDrillDown }) {
  const chartData = useMemo(() => {
    return COUNTRIES.map(country => {
      const txns = data.filter(t => t.country === country);
      const count = txns.length;
      const gmv = txns.reduce((s, t) => s + t.amount, 0);
      const completed = txns.filter(t => t.status === 'completed').length;
      const completionRate = count > 0 ? (completed / count) * 100 : 0;
      return {
        country,
        count,
        gmvK: Math.round(gmv / 1000 * 10) / 10,
        completionRate: Math.round(completionRate * 10) / 10,
      };
    });
  }, [data]);

  const handleBarClick = (barData) => {
    if (barData && barData.activePayload) {
      onDrillDown({ type: 'country', value: barData.activeLabel });
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <h3 className="text-base font-semibold text-white mb-1">Country Breakdown</h3>
      <p className="text-xs text-gray-500 mb-4">Click a bar to drill down</p>
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={chartData} onClick={handleBarClick} style={{ cursor: 'pointer' }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis
            dataKey="country"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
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
            width={40}
            domain={[0, 100]}
            unit="%"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => {
              const labels = { count: 'Transactions', gmvK: 'GMV ($K)', completionRate: 'Completion %' };
              return <span style={{ color: '#9ca3af', fontSize: 12 }}>{labels[value] || value}</span>;
            }}
          />
          <Bar yAxisId="left" dataKey="count" fill="#3b82f6" name="count" radius={[4, 4, 0, 0]} barSize={20} />
          <Bar yAxisId="left" dataKey="gmvK" fill="#10b981" name="gmvK" radius={[4, 4, 0, 0]} barSize={20} />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="completionRate"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 4, fill: '#f59e0b', stroke: '#92400e', strokeWidth: 1 }}
            name="completionRate"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
