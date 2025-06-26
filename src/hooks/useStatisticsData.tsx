
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { StatisticsTableData } from '@/types/statistics';
import { calculateDateRanges, calculateChange } from '@/utils/statisticsUtils';

export const useStatisticsData = (contractorId?: string, period: 'week' | 'month' | 'year' = 'month', selectedProject?: string | null) => {
  const fetchStatistics = async (): Promise<StatisticsTableData[]> => {
    if (!contractorId) return [];

    const { currentStart, currentEnd, previousStart, previousEnd } = calculateDateRanges(period);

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

    const now = new Date().toISOString();

    const metrics: StatisticsTableData[] = [
      {
        id: '1',
        metricType: 'active_projects',
        metricName: 'פרויקטים פעילים',
        currentValue: activeProjectsResult.data || 0,
        previousValue: prevActiveProjectsResult.data || 0,
        ...calculateChange(activeProjectsResult.data || 0, prevActiveProjectsResult.data || 0),
        period,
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
        period,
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
        period,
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
        period,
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
        period,
        lastUpdated: now,
        icon: '📊',
        color: '#8B5CF6'
      }
    ];

    return metrics;
  };

  return useQuery({
    queryKey: ['statistics-data', contractorId, period, selectedProject],
    queryFn: fetchStatistics,
    enabled: !!contractorId,
    refetchInterval: 60000, // Auto-refresh every 60 seconds
    staleTime: 30000,
  });
};
