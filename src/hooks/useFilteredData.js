import { useMemo } from 'react';

export function useFilteredData(transactions, filters) {
  return useMemo(() => {
    const { dateRange, countries, kycLevels, amountRange } = filters;

    return transactions.filter(txn => {
      // Date range filter
      if (dateRange.start && new Date(txn.date) < new Date(dateRange.start)) return false;
      if (dateRange.end && new Date(txn.date) > new Date(dateRange.end + 'T23:59:59Z')) return false;

      // Country filter
      if (countries.length > 0 && !countries.includes(txn.country)) return false;

      // KYC level filter
      if (kycLevels.length > 0 && !kycLevels.includes(txn.kycLevel)) return false;

      // Amount range filter
      if (txn.amount < amountRange[0] || txn.amount > amountRange[1]) return false;

      return true;
    });
  }, [transactions, filters]);
}
