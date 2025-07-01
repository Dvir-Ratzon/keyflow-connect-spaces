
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
        // בינתיים נחזיר נתונים דמה עד שנוסיף את הפונקציה למסד הנתונים
        console.log('Fetching performance metrics for contractor:', contractorId);
        
        // נחזיר נתונים דמה
        return {
          avg_response_time_hours: 12,
          completion_rate: 85,
          tenant_satisfaction: 4.2,
          active_projects: 5,
          total_documents: 23,
        };
      } catch (error) {
        console.error('Error in useContractorPerformanceMetrics:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 10 * 60 * 1000, // 10 דקות
    gcTime: 30 * 60 * 1000, // 30 דקות
  });
};
