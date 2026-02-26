import { useMemo } from 'react';

function computeKPIs(txns) {
  const total = txns.length;
  const gmv = txns.reduce((s, t) => s + t.amount, 0);
  const completed = txns.filter(t => t.status === 'completed');
  const completionRate = total > 0 ? (completed.length / total) * 100 : 0;

  let avgVerif = null;
  const withVerif = completed.filter(t => t.verificationCompletedAt);
  if (withVerif.length > 0) {
    const totalHours = withVerif.reduce((s, t) => {
      const diff = new Date(t.verificationCompletedAt) - new Date(t.date);
      return s + diff / 3600000;
    }, 0);
    avgVerif = totalHours / withVerif.length;
  }

  return { total, gmv, completionRate, avgVerif };
}

function computeDailyKPIs(txns) {
  const byDay = {};
  for (const t of txns) {
    const day = t.date.slice(0, 10);
    if (!byDay[day]) byDay[day] = [];
    byDay[day].push(t);
  }
  const days = Object.values(byDay);
  return days.map(d => computeKPIs(d));
}

function statsOf(vals) {
  if (vals.length === 0) return { mean: 0, std: 0 };
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length;
  return { mean, std: Math.sqrt(variance) };
}

function isAnomaly(val, stats) {
  return val > stats.mean + 2 * stats.std;
}

function formatGMV(n) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${Math.round(n).toLocaleString()}`;
  return `$${Math.round(n)}`;
}

function TrendArrow({ current, previous }) {
  if (previous === null || previous === undefined || previous === 0) return null;
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  const up = pct >= 0;
  return (
    <span className={`ml-2 text-sm font-medium ${up ? 'text-green-400' : 'text-red-400'}`}>
      {up ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

function AnomalyBadge() {
  return (
    <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-900/50 border border-red-700 text-red-400 text-xs font-semibold">
      ⚠ Anomaly
    </span>
  );
}

export default function KPICards({ data, allData }) {
  const { kpis, prevKpis, dailyStats } = useMemo(() => {
    const kpis = computeKPIs(data);

    // Previous period: shift back by same number of days
    const dates = data.map(t => t.date.slice(0, 10)).sort();
    const prevKpis = { total: null, gmv: null, completionRate: null, avgVerif: null };
    if (dates.length > 0) {
      const startDate = new Date(dates[0]);
      const endDate = new Date(dates[dates.length - 1]);
      const dayCount = Math.round((endDate - startDate) / 86400000) + 1;
      const prevEnd = new Date(startDate.getTime() - 86400000);
      const prevStart = new Date(prevEnd.getTime() - (dayCount - 1) * 86400000);
      const prevData = allData.filter(t => {
        const d = new Date(t.date);
        return d >= prevStart && d <= prevEnd;
      });
      const p = computeKPIs(prevData);
      prevKpis.total = p.total;
      prevKpis.gmv = p.gmv;
      prevKpis.completionRate = p.completionRate;
      prevKpis.avgVerif = p.avgVerif;
    }

    // Daily stats from allData for anomaly detection
    const daily = computeDailyKPIs(allData);
    const totalStats = statsOf(daily.map(d => d.total));
    const gmvStats = statsOf(daily.map(d => d.gmv));
    const crStats = statsOf(daily.map(d => d.completionRate));
    const avgVStats = statsOf(daily.filter(d => d.avgVerif !== null).map(d => d.avgVerif));

    return { kpis, prevKpis, dailyStats: { totalStats, gmvStats, crStats, avgVStats } };
  }, [data, allData]);

  const cards = [
    {
      label: 'Total Blocked Transactions',
      value: kpis.total.toLocaleString(),
      rawValue: kpis.total,
      prev: prevKpis.total,
      anomaly: isAnomaly(kpis.total, dailyStats.totalStats),
      sub: `${data.length} transactions in period`,
    },
    {
      label: 'Total Blocked GMV',
      value: formatGMV(kpis.gmv),
      rawValue: kpis.gmv,
      prev: prevKpis.gmv,
      anomaly: isAnomaly(kpis.gmv, dailyStats.gmvStats),
      sub: 'Sum of transaction amounts',
    },
    {
      label: 'Avg Verification Time',
      value: kpis.avgVerif !== null ? `${kpis.avgVerif.toFixed(1)}h` : '—',
      rawValue: kpis.avgVerif ?? 0,
      prev: prevKpis.avgVerif,
      anomaly: kpis.avgVerif !== null && isAnomaly(kpis.avgVerif, dailyStats.avgVStats),
      sub: 'Hours to complete (avg)',
    },
    {
      label: 'Completion Rate',
      value: `${kpis.completionRate.toFixed(1)}%`,
      rawValue: kpis.completionRate,
      prev: prevKpis.completionRate,
      anomaly: isAnomaly(kpis.completionRate, dailyStats.crStats),
      sub: 'Completed / Total',
    },
  ];

  return (
    <>
      {cards.map((card) => (
        <div key={card.label} className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-3xl font-bold text-white">{card.value}</span>
            {card.prev !== null && card.prev !== undefined && (
              <TrendArrow current={card.rawValue} previous={card.prev} />
            )}
            {card.anomaly && <AnomalyBadge />}
          </div>
          <div className="text-sm font-semibold text-gray-300">{card.label}</div>
          <div className="text-xs text-gray-500">{card.sub}</div>
        </div>
      ))}
    </>
  );
}
