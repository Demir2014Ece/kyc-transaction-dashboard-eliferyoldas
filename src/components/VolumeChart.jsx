import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00Z');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2,'0')}`;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const { count, gmv } = payload[0].payload;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl text-sm">
      <div className="font-semibold text-white mb-1">{label}</div>
      <div className="text-blue-400">Transactions: <span className="text-white font-medium">{count}</span></div>
      <div className="text-green-400">GMV: <span className="text-white font-medium">${gmv.toLocaleString(undefined, {maximumFractionDigits: 0})}</span></div>
    </div>
  );
}

export default function VolumeChart({ data, onDrillDown }) {
  const chartData = useMemo(() => {
    const byDay = {};
    for (const t of data) {
      const day = t.date.slice(0, 10);
      if (!byDay[day]) byDay[day] = { date: day, count: 0, gmv: 0 };
      byDay[day].count++;
      byDay[day].gmv += t.amount;
    }
    return Object.values(byDay)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({ ...d, label: formatDate(d.date), gmv: Math.round(d.gmv) }));
  }, [data]);

  const handleClick = (chartData) => {
    if (chartData && chartData.activePayload && chartData.activePayload.length > 0) {
      const date = chartData.activePayload[0].payload.date;
      onDrillDown({ type: 'date', value: date });
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 h-full">
      <h3 className="text-base font-semibold text-white mb-1">Daily Transaction Volume</h3>
      <p className="text-xs text-gray-500 mb-4">Click a data point to drill down</p>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={chartData} onClick={handleClick} style={{ cursor: 'pointer' }}>
          <defs>
            <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={{ stroke: '#374151' }}
            tickLine={false}
            interval={4}
          />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={35}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#volumeGradient)"
            dot={false}
            activeDot={{ r: 5, fill: '#3b82f6', stroke: '#1d4ed8', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
