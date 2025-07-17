
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { contractorLogger } from '@/utils/logger';

interface StatsData {
  activeTenantsCount: number;
  completedRequestsCount: number;
  pendingRequestsCount: number;
  highPriorityRequestsCount: number;
}

export const useContractorStats = (userId?: string) => {
  return useQuery({
    queryKey: ['contractor-dashboard-stats', userId],
    queryFn: async (): Promise<StatsData> => {
      if (!userId) {
        contractorLogger.debug('No userId provided for stats');
        return {
          activeTenantsCount: 0,
          completedRequestsCount: 0,
          pendingRequestsCount: 0,
          highPriorityRequestsCount: 0
        };
      }

      contractorLogger.debug('Fetching contractor stats', { userId });

      try {
        // Use the optimized database function for better performance
        const { data, error } = await supabase
          .rpc('get_contractor_dashboard_stats', {
            contractor_uuid: userId
          });

        if (error) {
          contractorLogger.error('Error fetching contractor stats:', error);
          throw error;
        }

        const stats = data?.[0];
        
        if (!stats) {
          return { activeTenantsCount: 0, completedRequestsCount: 0, pendingRequestsCount: 0, highPriorityRequestsCount: 0 };
        }

        const result = {
          activeTenantsCount: stats.total_tenants || 0,
          completedRequestsCount: stats.completed_requests || 0,
          pendingRequestsCount: stats.pending_requests || 0,
          highPriorityRequestsCount: 0 // Database function doesn't calculate this yet
        };

        contractorLogger.info('Successfully fetched contractor stats', result);
        return result;
      } catch (error) {
        contractorLogger.error('Contractor stats fetch error', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 10 * 60 * 1000, // 10 minutes - stats don't change frequently
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      contractorLogger.debug('Retrying contractor stats fetch', { attempt: failureCount + 1 });
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });
};
