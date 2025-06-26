
import { useState, useCallback, useEffect } from 'react';
import { StatisticsFilters, StatisticsSort } from '@/types/statistics';

const DEFAULT_VISIBLE_COLUMNS = [
  'metricName',
  'currentValue', 
  'changePercentage',
  'status',
  'relatedProject',
  'lastUpdated'
];

export const useStatisticsFilters = () => {
  const [filters, setFilters] = useState<StatisticsFilters>({
    period: 'month',
    selectedProject: null,
    visibleColumns: JSON.parse(localStorage.getItem('statistics-columns') || JSON.stringify(DEFAULT_VISIBLE_COLUMNS))
  });

  const [sort, setSort] = useState<StatisticsSort>({
    column: 'metricName',
    order: 'asc'
  });

  // Save column preferences to localStorage
  useEffect(() => {
    localStorage.setItem('statistics-columns', JSON.stringify(filters.visibleColumns));
  }, [filters.visibleColumns]);

  const updateFilters = useCallback((newFilters: Partial<StatisticsFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const updateSort = useCallback((column: string) => {
    setSort(prev => ({
      column,
      order: prev.column === column && prev.order === 'asc' ? 'desc' : 'asc'
    }));
  }, []);

  const resetColumnPreferences = useCallback(() => {
    const defaultColumns = [...DEFAULT_VISIBLE_COLUMNS];
    setFilters(prev => ({ ...prev, visibleColumns: defaultColumns }));
    localStorage.setItem('statistics-columns', JSON.stringify(defaultColumns));
  }, []);

  return {
    filters,
    sort,
    updateFilters,
    updateSort,
    resetColumnPreferences
  };
};
