import { useEffect, useMemo } from 'react';
import TransactionTable from './TransactionTable';

const TYPE_LABELS = {
  date: 'Date',
  status: 'Status',
  country: 'Country',
  kycLevel: 'KYC Level',
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
  abandoned: 'Abandoned',
};

export default function DrillDownModal({ isOpen, onClose, filter, data }) {
  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const filteredData = useMemo(() => {
    if (!filter || !data) return [];
    const { type, value } = filter;
    switch (type) {
      case 'date':
        return data.filter(t => t.date.slice(0, 10) === value);
      case 'status':
        return data.filter(t => t.status === value);
      case 'country':
        return data.filter(t => t.country === value);
      case 'kycLevel':
        return data.filter(t => t.kycLevel === value);
      default:
        return data;
    }
  }, [filter, data]);

  const title = useMemo(() => {
    if (!filter) return 'Transactions';
    const { type, value } = filter;
    let displayValue = value;
    if (type === 'status') displayValue = STATUS_LABELS[value] || value;
    if (type === 'kycLevel') displayValue = `Level ${value}`;
    if (type === 'date') {
      const d = new Date(value + 'T00:00:00Z');
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      displayValue = `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2,'0')}, ${d.getUTCFullYear()}`;
    }
    return `Transactions — ${TYPE_LABELS[type] || type}: ${displayValue}`;
  }, [filter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12"
      style={{
        backgroundColor: 'rgba(3, 7, 18, 0.85)',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.15s ease-out',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95) translateY(-8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-7xl max-h-[85vh] flex flex-col shadow-2xl"
        style={{ animation: 'scaleIn 0.15s ease-out' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{filteredData.length.toLocaleString()} transactions match this filter</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors cursor-pointer text-lg font-bold"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6">
          {filteredData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-500">
              No transactions found for this filter.
            </div>
          ) : (
            <TransactionTable data={filteredData} />
          )}
        </div>
      </div>
    </div>
  );
}
