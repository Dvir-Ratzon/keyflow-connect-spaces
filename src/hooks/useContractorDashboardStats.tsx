
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ContractorDashboardStats {
  total_projects: number;
  total_tenants: number;
  total_service_requests: number;
  completed_requests: number;
  pending_requests: number;
  total_announcements: number;
  avg_feedback_rating: number;
  total_documents: number;
}

export const useContractorDashboardStats = (contractorId?: string) => {
  return useQuery({
    queryKey: ['contractor-dashboard-stats', contractorId],
    queryFn: async (): Promise<ContractorDashboardStats | null> => {
      if (!contractorId) {
        return null;
      }

      try {
        // Using the new function to get statistics
        const { data, error } = await supabase.rpc('get_contractor_dashboard_stats', {
          contractor_uuid: contractorId
        });

        if (error) {
          console.error('Error fetching contractor dashboard stats:', error);
          throw error;
        }

        // The function returns an array with one row
        if (data && Array.isArray(data) && data.length > 0) {
          const stats = data[0];
          return {
            total_projects: Number(stats.total_projects) || 0,
            total_tenants: Number(stats.total_tenants) || 0,
            total_service_requests: Number(stats.total_service_requests) || 0,
            completed_requests: Number(stats.completed_requests) || 0,
            pending_requests: Number(stats.pending_requests) || 0,
            total_announcements: Number(stats.total_announcements) || 0,
            avg_feedback_rating: Number(stats.avg_feedback_rating) || 0,
            total_documents: Number(stats.total_documents) || 0,
          };
        }

        return {
          total_projects: 0,
          total_tenants: 0,
          total_service_requests: 0,
          completed_requests: 0,
          pending_requests: 0,
          total_announcements: 0,
          avg_feedback_rating: 0,
          total_documents: 0,
        };
      } catch (error) {
        console.error('Error in useContractorDashboardStats:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaces cacheTime)
  });
};
