
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface PerformanceMetrics {
  avg_response_time_hours: number;
  completion_rate: number;
  tenant_satisfaction: number;
  active_projects: number;
  total_documents: number;
}

export const useContractorPerformanceMetrics = (
  contractorId?: string, 
  periodMonths: number = 3
) => {
  return useQuery({
    queryKey: ['contractor-performance-metrics', contractorId, periodMonths],
    queryFn: async (): Promise<PerformanceMetrics | null> => {
      if (!contractorId) {
        return null;
      }

      try {
        const { data, error } = await supabase.rpc('get_contractor_performance_metrics', {
          contractor_uuid: contractorId,
          period_months: periodMonths
        });

        if (error) {
          console.error('Error fetching performance metrics:', error);
          throw error;
        }

        if (data && data.length > 0) {
          const metrics = data[0];
          return {
            avg_response_time_hours: Number(metrics.avg_response_time_hours) || 0,
            completion_rate: Number(metrics.completion_rate) || 0,
            tenant_satisfaction: Number(metrics.tenant_satisfaction) || 0,
            active_projects: Number(metrics.active_projects) || 0,
            total_documents: Number(metrics.total_documents) || 0,
          };
        }

        return {
          avg_response_time_hours: 0,
          completion_rate: 0,
          tenant_satisfaction: 0,
          active_projects: 0,
          total_documents: 0,
        };
      } catch (error) {
        console.error('Error in useContractorPerformanceMetrics:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 10 * 60 * 1000, // 10 דקות
    cacheTime: 30 * 60 * 1000, // 30 דקות
  });
};
