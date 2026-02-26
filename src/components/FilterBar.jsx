import { useCallback } from 'react';

const COUNTRIES = ['MX', 'CO', 'BR', 'AR', 'PE'];
const KYC_LEVELS = [0, 1, 2];

const DEFAULT_FILTERS = {
  dateRange: { start: '2026-01-27', end: '2026-02-25' },
  countries: [],
  kycLevels: [],
  amountRange: [0, 8000],
};

export default function FilterBar({ filters, setFilters }) {
  const { dateRange, countries, kycLevels, amountRange } = filters;

  const setDateRange = useCallback((start, end) => {
    setFilters(f => ({ ...f, dateRange: { start, end } }));
  }, [setFilters]);

  const toggleCountry = useCallback((c) => {
    setFilters(f => {
      const next = f.countries.includes(c)
        ? f.countries.filter(x => x !== c)
        : [...f.countries, c];
      return { ...f, countries: next };
    });
  }, [setFilters]);

  const toggleKycLevel = useCallback((lvl) => {
    setFilters(f => {
      const next = f.kycLevels.includes(lvl)
        ? f.kycLevels.filter(x => x !== lvl)
        : [...f.kycLevels, lvl];
      return { ...f, kycLevels: next };
    });
  }, [setFilters]);

  const setAmount = useCallback((idx, val) => {
    setFilters(f => {
      const next = [...f.amountRange];
      next[idx] = Number(val);
      return { ...f, amountRange: next };
    });
  }, [setFilters]);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, [setFilters]);

  // Quick date range helpers
  const setLast7 = () => setDateRange('2026-02-19', '2026-02-25');
  const setLast14 = () => setDateRange('2026-02-12', '2026-02-25');
  const setLast30 = () => setDateRange('2026-01-27', '2026-02-25');

  const isLast7 = dateRange.start === '2026-02-19' && dateRange.end === '2026-02-25';
  const isLast14 = dateRange.start === '2026-02-12' && dateRange.end === '2026-02-25';
  const isLast30 = dateRange.start === '2026-01-27' && dateRange.end === '2026-02-25';

  const btnBase = 'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer';
  const btnActive = `${btnBase} bg-blue-600 text-white`;
  const btnInactive = `${btnBase} bg-gray-800 text-gray-300 hover:bg-gray-700`;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
      <div className="flex flex-wrap items-start gap-6">

        {/* Date Range */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Date Range</span>
          <div className="flex gap-2 items-center flex-wrap">
            <button className={isLast7 ? btnActive : btnInactive} onClick={setLast7}>Last 7 Days</button>
            <button className={isLast14 ? btnActive : btnInactive} onClick={setLast14}>Last 14 Days</button>
            <button className={isLast30 ? btnActive : btnInactive} onClick={setLast30}>Last 30 Days</button>
            <span className="text-gray-600 text-sm mx-1">|</span>
            <input
              type="date"
              value={dateRange.start}
              min="2026-01-27"
              max="2026-02-25"
              onChange={e => setFilters(f => ({ ...f, dateRange: { ...f.dateRange, start: e.target.value } }))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
            />
            <span className="text-gray-500 text-sm">to</span>
            <input
              type="date"
              value={dateRange.end}
              min="2026-01-27"
              max="2026-02-25"
              onChange={e => setFilters(f => ({ ...f, dateRange: { ...f.dateRange, end: e.target.value } }))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Countries */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Country</span>
          <div className="flex gap-2 flex-wrap">
            {COUNTRIES.map(c => {
              const active = countries.length === 0 || countries.includes(c);
              const selected = countries.includes(c);
              return (
                <button
                  key={c}
                  onClick={() => toggleCountry(c)}
                  className={`${btnBase} ${selected ? btnActive : countries.length === 0 ? btnInactive : 'px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-800 text-gray-500 hover:bg-gray-700 cursor-pointer transition-colors'}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* KYC Level */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">KYC Level</span>
          <div className="flex gap-2">
            {KYC_LEVELS.map(lvl => {
              const selected = kycLevels.includes(lvl);
              return (
                <button
                  key={lvl}
                  onClick={() => toggleKycLevel(lvl)}
                  className={selected ? btnActive : btnInactive}
                >
                  Level {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount Range */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount Range</span>
          <div className="flex gap-2 items-center">
            <span className="text-gray-400 text-sm">$</span>
            <input
              type="number"
              min={0}
              max={8000}
              value={amountRange[0]}
              onChange={e => setAmount(0, e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-sm text-white w-24 focus:outline-none focus:border-blue-500"
              placeholder="Min"
            />
            <span className="text-gray-500 text-sm">–</span>
            <span className="text-gray-400 text-sm">$</span>
            <input
              type="number"
              min={0}
              max={8000}
              value={amountRange[1]}
              onChange={e => setAmount(1, e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-sm text-white w-24 focus:outline-none focus:border-blue-500"
              placeholder="Max"
            />
          </div>
        </div>

        {/* Reset */}
        <div className="flex flex-col justify-end ml-auto">
          <button
            onClick={handleReset}
            className="px-4 py-1.5 rounded-lg text-sm font-medium bg-gray-700 text-gray-300 hover:bg-gray-600 cursor-pointer transition-colors border border-gray-600"
          >
            Reset Filters
          </button>
        </div>

      </div>
    </div>
  );
}
