import { useState, useMemo } from 'react';

const STATUS_COLORS = {
  pending: 'bg-indigo-900/50 text-indigo-300 border-indigo-700',
  in_progress: 'bg-blue-900/50 text-blue-300 border-blue-700',
  completed: 'bg-green-900/50 text-green-300 border-green-700',
  failed: 'bg-red-900/50 text-red-300 border-red-700',
  abandoned: 'bg-yellow-900/50 text-yellow-300 border-yellow-700',
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
  abandoned: 'Abandoned',
};

const PAGE_SIZE = 25;

const COLUMNS = [
  { key: 'date', label: 'Date', sortable: true },
  { key: 'country', label: 'Country', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true },
  { key: 'kycLevel', label: 'KYC Level', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'userType', label: 'User Type', sortable: true },
  { key: 'transactionType', label: 'Tx Type', sortable: true },
  { key: 'paymentCorridor', label: 'Corridor', sortable: true },
];

function SortIcon({ col, sortKey, sortDir }) {
  if (col !== sortKey) return <span className="ml-1 text-gray-600">↕</span>;
  return <span className="ml-1 text-blue-400">{sortDir === 'asc' ? '↑' : '↓'}</span>;
}

export default function TransactionTable({ data }) {
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [corridorSearch, setCorridorSearch] = useState('');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    if (!corridorSearch.trim()) return data;
    const q = corridorSearch.trim().toLowerCase();
    return data.filter(t => t.paymentCorridor.toLowerCase().includes(q));
  }, [data, corridorSearch]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av = a[sortKey];
      let bv = b[sortKey];
      if (sortKey === 'date') {
        av = new Date(av).getTime();
        bv = new Date(bv).getTime();
      } else if (sortKey === 'amount' || sortKey === 'kycLevel') {
        av = Number(av);
        bv = Number(bv);
      } else {
        av = String(av).toLowerCase();
        bv = String(bv).toLowerCase();
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageData = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleCorridorSearch = (e) => {
    setCorridorSearch(e.target.value);
    setPage(1);
  };

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2,'0')} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`;
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-base font-semibold text-white mb-1">Transaction Log</h3>
          <p className="text-xs text-gray-500">{filtered.length.toLocaleString()} transactions</p>
        </div>
        <input
          type="text"
          placeholder="Search corridor (e.g. MX→CO)…"
          value={corridorSearch}
          onChange={handleCorridorSearch}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white w-56 focus:outline-none focus:border-blue-500 placeholder-gray-500"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="table-auto w-full text-sm">
          <thead>
            <tr className="bg-gray-800 text-gray-400">
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && handleSort(col.key)}
                  className={`text-left px-3 py-2 font-medium first:rounded-tl-lg last:rounded-tr-lg ${col.sortable ? 'cursor-pointer hover:text-white select-none' : ''}`}
                >
                  {col.label}
                  {col.sortable && <SortIcon col={col.key} sortKey={sortKey} sortDir={sortDir} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="text-center py-8 text-gray-500">No transactions found</td>
              </tr>
            ) : (
              pageData.map((txn, i) => (
                <tr
                  key={txn.id}
                  className={`border-b border-gray-800 hover:bg-gray-800 transition-colors ${i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-900/50'}`}
                >
                  <td className="px-3 py-2 text-gray-300 whitespace-nowrap font-mono text-xs">{formatDate(txn.date)}</td>
                  <td className="px-3 py-2">
                    <span className="font-semibold text-white">{txn.country}</span>
                  </td>
                  <td className="px-3 py-2 text-right text-white font-medium">
                    ${txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-gray-700 text-gray-300 text-xs font-semibold">
                      L{txn.kycLevel}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`inline-block px-2 py-0.5 rounded-full border text-xs font-semibold ${STATUS_COLORS[txn.status] || 'bg-gray-800 text-gray-300'}`}>
                      {STATUS_LABELS[txn.status] || txn.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-400 capitalize">{txn.userType}</td>
                  <td className="px-3 py-2 text-gray-400 capitalize text-xs">{txn.transactionType}</td>
                  <td className="px-3 py-2 font-mono text-xs text-gray-300">{txn.paymentCorridor}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
        <span className="text-xs text-gray-500">
          Page {currentPage} of {totalPages} &mdash; showing {((currentPage - 1) * PAGE_SIZE) + 1}–{Math.min(currentPage * PAGE_SIZE, sorted.length)} of {sorted.length.toLocaleString()}
        </span>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setPage(1)}
            disabled={currentPage === 1}
            className="px-2 py-1 rounded-lg text-xs bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            «
          </button>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 rounded-lg text-xs bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Prev
          </button>

          {/* Page number buttons */}
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (currentPage <= 3) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = currentPage - 2 + i;
            }
            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`px-3 py-1 rounded-lg text-xs cursor-pointer transition-colors ${pageNum === currentPage ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 rounded-lg text-xs bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Next
          </button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={currentPage === totalPages}
            className="px-2 py-1 rounded-lg text-xs bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            »
          </button>
        </div>
      </div>
    </div>
  );
}
