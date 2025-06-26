
import { useQuery } from '@tanstack/react-query';
import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { StatisticsTableData, StatisticsFilters, StatisticsSort } from '@/types/statistics';

const DEFAULT_VISIBLE_COLUMNS = [
  'metricName',
  'currentValue', 
  'changePercentage',
  'status',
  'relatedProject',
  'lastUpdated'
];

export const useStatisticsTable = (contractorId?: string) => {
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

  const calculateDateRanges = useCallback((period: 'week' | 'month' | 'year') => {
    const now = new Date();
    let currentStart: Date, currentEnd: Date, previousStart: Date, previousEnd: Date;

    switch (period) {
      case 'week':
        currentEnd = now;
        currentStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        previousEnd = new Date(currentStart.getTime() - 1);
        previousStart = new Date(previousEnd.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        currentEnd = now;
        currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
        previousEnd = new Date(currentStart.getTime() - 1);
        previousStart = new Date(previousEnd.getFullYear(), previousEnd.getMonth(), 1);
        break;
      case 'year':
        currentEnd = now;
        currentStart = new Date(now.getFullYear(), 0, 1);
        previousEnd = new Date(currentStart.getTime() - 1);
        previousStart = new Date(previousEnd.getFullYear(), 0, 1);
        break;
    }

    return { currentStart, currentEnd, previousStart, previousEnd };
  }, []);

  const fetchStatistics = async (): Promise<StatisticsTableData[]> => {
    if (!contractorId) return [];

    const { currentStart, currentEnd, previousStart, previousEnd } = calculateDateRanges(filters.period);

    // Call all database functions
    const [
      activeProjectsResult,
      activeTenantsResult,
      announcementsResult,
      serviceRequestsResult,
      completionResult,
      // Previous period data
      prevActiveProjectsResult,
      prevActiveTenantsResult,
      prevAnnouncementsResult,
      prevServiceRequestsResult,
      prevCompletionResult
    ] = await Promise.all([
      supabase.rpc('get_active_projects_count', {
        contractor_uuid: contractorId,
        period_start: currentStart.toISOString(),
        period_end: currentEnd.toISOString()
      }),
      supabase.rpc('get_active_tenants_count', {
        contractor_uuid: contractorId,
        period_start: currentStart.toISOString(),
        period_end: currentEnd.toISOString()
      }),
      supabase.rpc('get_monthly_announcements_count', {
        contractor_uuid: contractorId,
        period_start: currentStart.toISOString(),
        period_end: currentEnd.toISOString()
      }),
      supabase.rpc('get_monthly_service_requests_count', {
        contractor_uuid: contractorId,
        period_start: currentStart.toISOString(),
        period_end: currentEnd.toISOString()
      }),
      supabase.rpc('get_service_requests_completion_percentage', {
        contractor_uuid: contractorId,
        period_start: currentStart.toISOString(),
        period_end: currentEnd.toISOString()
      }),
      // Previous period
      supabase.rpc('get_active_projects_count', {
        contractor_uuid: contractorId,
        period_start: previousStart.toISOString(),
        period_end: previousEnd.toISOString()
      }),
      supabase.rpc('get_active_tenants_count', {
        contractor_uuid: contractorId,
        period_start: previousStart.toISOString(),
        period_end: previousEnd.toISOString()
      }),
      supabase.rpc('get_monthly_announcements_count', {
        contractor_uuid: contractorId,
        period_start: previousStart.toISOString(),
        period_end: previousEnd.toISOString()
      }),
      supabase.rpc('get_monthly_service_requests_count', {
        contractor_uuid: contractorId,
        period_start: previousStart.toISOString(),
        period_end: previousEnd.toISOString()
      }),
      supabase.rpc('get_service_requests_completion_percentage', {
        contractor_uuid: contractorId,
        period_start: previousStart.toISOString(),
        period_end: previousEnd.toISOString()
      })
    ]);

    const calculateChange = (current: number, previous: number): { changePercentage: number; status: 'positive' | 'negative' | 'neutral' } => {
      if (previous === 0) {
        return { changePercentage: current > 0 ? 100 : 0, status: current > 0 ? 'positive' : 'neutral' };
      }
      const change = ((current - previous) / previous) * 100;
      return {
        changePercentage: Math.round(change * 100) / 100,
        status: change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
      };
    };

    const now = new Date().toISOString();

    const metrics: StatisticsTableData[] = [
      {
        id: '1',
        metricType: 'active_projects',
        metricName: 'פרויקטים פעילים',
        currentValue: activeProjectsResult.data || 0,
        previousValue: prevActiveProjectsResult.data || 0,
        ...calculateChange(activeProjectsResult.data || 0, prevActiveProjectsResult.data || 0),
        period: filters.period,
        lastUpdated: now,
        icon: '🏗️',
        color: '#3B82F6'
      },
      {
        id: '2',
        metricType: 'active_tenants',
        metricName: 'דיירים פעילים',
        currentValue: activeTenantsResult.data || 0,
        previousValue: prevActiveTenantsResult.data || 0,
        ...calculateChange(activeTenantsResult.data || 0, prevActiveTenantsResult.data || 0),
        period: filters.period,
        lastUpdated: now,
        icon: '👥',
        color: '#10B981'
      },
      {
        id: '3',
        metricType: 'monthly_announcements',
        metricName: 'הודעות שנשלחו',
        currentValue: announcementsResult.data || 0,
        previousValue: prevAnnouncementsResult.data || 0,
        ...calculateChange(announcementsResult.data || 0, prevAnnouncementsResult.data || 0),
        period: filters.period,
        lastUpdated: now,
        icon: '📢',
        color: '#F59E0B'
      },
      {
        id: '4',
        metricType: 'monthly_service_requests',
        metricName: 'בקשות שירות',
        currentValue: serviceRequestsResult.data || 0,
        previousValue: prevServiceRequestsResult.data || 0,
        ...calculateChange(serviceRequestsResult.data || 0, prevServiceRequestsResult.data || 0),
        period: filters.period,
        lastUpdated: now,
        icon: '🔧',
        color: '#EF4444'
      },
      {
        id: '5',
        metricType: 'completed_requests_percentage',
        metricName: 'אחוז השלמה',
        currentValue: Math.round((completionResult.data || 0) * 100) / 100,
        previousValue: Math.round((prevCompletionResult.data || 0) * 100) / 100,
        ...calculateChange(completionResult.data || 0, prevCompletionResult.data || 0),
        period: filters.period,
        lastUpdated: now,
        icon: '📊',
        color: '#8B5CF6'
      }
    ];

    return metrics;
  };

  const { data: statistics = [], isLoading, error, refetch } = useQuery({
    queryKey: ['statistics-table', contractorId, filters.period, filters.selectedProject],
    queryFn: fetchStatistics,
    enabled: !!contractorId,
    refetchInterval: 60000, // Auto-refresh every 60 seconds
    staleTime: 30000,
  });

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
