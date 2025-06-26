
import { useCallback } from 'react';
import { StatisticsTableData } from '@/types/statistics';
import { useStatisticsData } from './useStatisticsData';
import { useStatisticsFilters } from './useStatisticsFilters';

export const useStatisticsTable = (contractorId?: string) => {
  const {
    filters,
    sort,
    updateFilters,
    updateSort,
    resetColumnPreferences
  } = useStatisticsFilters();

  const { data: statistics = [], isLoading, error, refetch } = useStatisticsData(
    contractorId,
    filters.period,
    filters.selectedProject
  );

  const sortedStatistics = [...statistics].sort((a, b) => {
    const aValue = a[sort.column as keyof StatisticsTableData];
    const bValue = b[sort.column as keyof StatisticsTableData];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sort.order === 'asc' 
        ? aValue.localeCompare(bValue, 'he') 
        : bValue.localeCompare(aValue, 'he');
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sort.order === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  return {
    statistics: sortedStatistics,
    filters,
    sort,
    isLoading,
    error,
    updateFilters,
    updateSort,
    resetColumnPreferences,
    refetch
  };
};
