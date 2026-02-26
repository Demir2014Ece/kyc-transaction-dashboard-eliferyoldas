import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ResponsiveContainer, LabelList
} from 'recharts';

const BREAKDOWN_COLORS = {
  MX: '#3b82f6',
  CO: '#10b981',
  BR: '#f59e0b',
  AR: '#8b5cf6',
  PE: '#ef4444',
  0: '#6366f1',
  1: '#3b82f6',
  2: '#10b981',
};

const FUNNEL_COLORS = ['#3b82f6', '#6366f1', '#10b981'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-xl text-sm">
      <div className="font-semibold text-white mb-2">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 text-gray-300">
          <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: p.fill || p.color }} />
          <span className="text-white font-medium">{p.value.toLocaleString()}</span>
          {p.payload.pct !== undefined && (
            <span className="text-gray-400 text-xs">({p.payload.pct}% of total)</span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function VerificationFunnel({ data }) {
  const [breakdown, setBreakdown] = useState('none'); // 'none' | 'country' | 'kycLevel'

  const { funnelData, breakdownData } = useMemo(() => {
    const total = data.length;
    const active = data.filter(t => t.status === 'pending' || t.status === 'in_progress').length;
    const completed = data.filter(t => t.status === 'completed').length;
    const failed = data.filter(t => t.status === 'failed').length;
    const abandoned = data.filter(t => t.status === 'abandoned').length;

    const funnelData = [
      {
        stage: 'Total Blocked',
        value: total,
        pct: '100',
      },
      {
        stage: 'Active',
        value: active,
        pct: total > 0 ? ((active / total) * 100).toFixed(1) : '0',
      },
      {
        stage: 'Completed',
        value: completed,
        pct: total > 0 ? ((completed / total) * 100).toFixed(1) : '0',
      },
      {
        stage: 'Failed',
        value: failed,
        pct: total > 0 ? ((failed / total) * 100).toFixed(1) : '0',
      },
      {
        stage: 'Abandoned',
        value: abandoned,
        pct: total > 0 ? ((abandoned / total) * 100).toFixed(1) : '0',
      },
    ];

    // Breakdown data
    let breakdownData = [];
    if (breakdown === 'country') {
      const countries = ['MX', 'CO', 'BR', 'AR', 'PE'];
      breakdownData = countries.map(c => {
        const txns = data.filter(t => t.country === c);
        return {
          name: c,
          total: txns.length,
          active: txns.filter(t => t.status === 'pending' || t.status === 'in_progress').length,
          completed: txns.filter(t => t.status === 'completed').length,
          failed: txns.filter(t => t.status === 'failed').length,
          abandoned: txns.filter(t => t.status === 'abandoned').length,
        };
      });
    } else if (breakdown === 'kycLevel') {
      breakdownData = [0, 1, 2].map(lvl => {
        const txns = data.filter(t => t.kycLevel === lvl);
        return {
          name: `Level ${lvl}`,
          total: txns.length,
          active: txns.filter(t => t.status === 'pending' || t.status === 'in_progress').length,
          completed: txns.filter(t => t.status === 'completed').length,
          failed: txns.filter(t => t.status === 'failed').length,
          abandoned: txns.filter(t => t.status === 'abandoned').length,
        };
      });
    }

    return { funnelData, breakdownData };
  }, [data, breakdown]);

  const btnBase = 'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer';
  const btnActive = `${btnBase} bg-blue-600 text-white`;
  const btnInactive = `${btnBase} bg-gray-800 text-gray-300 hover:bg-gray-700`;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-base font-semibold text-white mb-1">Verification Funnel</h3>
          <p className="text-xs text-gray-500">Pipeline from blocked to final outcomes</p>
        </div>
        <div className="flex gap-2">
          <button className={breakdown === 'none' ? btnActive : btnInactive} onClick={() => setBreakdown('none')}>Overview</button>
          <button className={breakdown === 'country' ? btnActive : btnInactive} onClick={() => setBreakdown('country')}>By Country</button>
          <button className={breakdown === 'kycLevel' ? btnActive : btnInactive} onClick={() => setBreakdown('kycLevel')}>By KYC Level</button>
        </div>
      </div>

      {breakdown === 'none' ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            layout="vertical"
            data={funnelData}
            margin={{ left: 16, right: 60, top: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="stage"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
              {funnelData.map((entry, index) => (
                <Cell key={entry.stage} fill={FUNNEL_COLORS[Math.min(index, FUNNEL_COLORS.length - 1)]} />
              ))}
              <LabelList
                dataKey="pct"
                position="right"
                formatter={(v) => `${v}%`}
                style={{ fill: '#9ca3af', fontSize: 11 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2 pr-4 font-medium">{breakdown === 'country' ? 'Country' : 'KYC Level'}</th>
                <th className="text-right py-2 px-3 font-medium">Total</th>
                <th className="text-right py-2 px-3 font-medium">Active</th>
                <th className="text-right py-2 px-3 font-medium">Completed</th>
                <th className="text-right py-2 px-3 font-medium">Failed</th>
                <th className="text-right py-2 px-3 font-medium">Abandoned</th>
                <th className="text-right py-2 px-3 font-medium">Completion %</th>
              </tr>
            </thead>
            <tbody>
              {breakdownData.map(row => (
                <tr key={row.name} className="border-b border-gray-800 hover:bg-gray-800/50">
                  <td className="py-2 pr-4 font-semibold text-white">{row.name}</td>
                  <td className="text-right py-2 px-3 text-gray-300">{row.total.toLocaleString()}</td>
                  <td className="text-right py-2 px-3 text-blue-400">{row.active.toLocaleString()}</td>
                  <td className="text-right py-2 px-3 text-green-400">{row.completed.toLocaleString()}</td>
                  <td className="text-right py-2 px-3 text-red-400">{row.failed.toLocaleString()}</td>
                  <td className="text-right py-2 px-3 text-yellow-400">{row.abandoned.toLocaleString()}</td>
                  <td className="text-right py-2 px-3 text-white font-medium">
                    {row.total > 0 ? `${((row.completed / row.total) * 100).toFixed(1)}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
