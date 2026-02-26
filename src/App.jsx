import { useState } from 'react';
import { transactions } from './data/mockData';
import { useFilteredData } from './hooks/useFilteredData';
import FilterBar from './components/FilterBar';
import KPICards from './components/KPICards';
import VolumeChart from './components/VolumeChart';
import StatusBreakdown from './components/StatusBreakdown';
import CountryHeatmap from './components/CountryHeatmap';
import KYCLevelChart from './components/KYCLevelChart';
import VerificationFunnel from './components/VerificationFunnel';
import TransactionTable from './components/TransactionTable';
import DrillDownModal from './components/DrillDownModal';

const DEFAULT_FILTERS = {
  dateRange: { start: '2026-01-27', end: '2026-02-25' },
  countries: [],
  kycLevels: [],
  amountRange: [0, 8000],
};

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [drillDown, setDrillDown] = useState(null);

  const filteredData = useFilteredData(transactions, filters);

  return (
    <div className="bg-gray-950 text-white min-h-screen">
      <div className="max-w-screen-2xl mx-auto px-6 py-6">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            KYC Transaction Analytics Dashboard
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Monitoring blocked transaction flows across LatAm corridors &mdash;{' '}
            <span className="text-gray-300 font-medium">{filteredData.length.toLocaleString()}</span> transactions in view
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <KPICards data={filteredData} allData={transactions} />
        </div>

        {/* Filter Bar */}
        <FilterBar filters={filters} setFilters={setFilters} />

        {/* Volume + Status row */}
        <div className="grid grid-cols-5 gap-4 mt-4">
          <div className="col-span-3">
            <VolumeChart data={filteredData} onDrillDown={setDrillDown} />
          </div>
          <div className="col-span-2">
            <StatusBreakdown data={filteredData} onDrillDown={setDrillDown} />
          </div>
        </div>

        {/* Country + KYC Level row */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <CountryHeatmap data={filteredData} onDrillDown={setDrillDown} />
          <KYCLevelChart data={filteredData} onDrillDown={setDrillDown} />
        </div>

        {/* Funnel */}
        <div className="mt-4">
          <VerificationFunnel data={filteredData} />
        </div>

        {/* Transaction Table */}
        <div className="mt-4">
          <TransactionTable data={filteredData} />
        </div>

      </div>

      {/* Drill-Down Modal */}
      <DrillDownModal
        isOpen={drillDown !== null}
        onClose={() => setDrillDown(null)}
        filter={drillDown}
        data={filteredData}
      />
    </div>
  );
}
