
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ContractorStats } from './types';

export const useContractorStats = (contractorId?: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["contractor-stats", contractorId],
    queryFn: async (): Promise<ContractorStats> => {
      if (!contractorId) {
        return { activeTenantsCount: 0, completedRequestsCount: 0, pendingRequestsCount: 0, highPriorityRequestsCount: 0 };
      }

      try {
        // Use the database function instead of the dropped view
        const { data, error } = await supabase
          .rpc('get_contractor_dashboard_stats', {
            contractor_uuid: contractorId
          });

        if (error) {
          console.error('Error fetching contractor stats:', error);
          throw error;
        }

        const stats = data?.[0];
        
        if (!stats) {
          return { activeTenantsCount: 0, completedRequestsCount: 0, pendingRequestsCount: 0, highPriorityRequestsCount: 0 };
        }

        return {
          activeTenantsCount: stats.total_tenants || 0,
          completedRequestsCount: stats.completed_requests || 0,
          pendingRequestsCount: stats.pending_requests || 0,
          highPriorityRequestsCount: 0 // This would need to be calculated based on priority field
        };
      } catch (error) {
        console.error('Error fetching contractor stats:', error);
        return { activeTenantsCount: 0, completedRequestsCount: 0, pendingRequestsCount: 0, highPriorityRequestsCount: 0 };
      }
    },
    enabled: !!contractorId && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
};
