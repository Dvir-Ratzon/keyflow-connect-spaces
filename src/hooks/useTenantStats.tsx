
import { useOptimizedQuery } from '@/hooks/useOptimizedQuery';
import { supabase } from '@/integrations/supabase/client';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';

export const useTenantStats = () => {
  const { userId } = useOptimizedAuth();

  return useOptimizedQuery({
    queryKey: ['tenant-stats', userId],
    queryFn: async () => {
      if (!userId) return null;

      // Get tenant's service requests statistics
      const { data: serviceRequests, error } = await supabase
        .from('service_requests')
        .select('status')
        .eq('tenant_id', userId);

      if (error) {
        console.error('Error fetching tenant stats:', error);
        throw error;
      }

      const pendingRequests = serviceRequests?.filter(
        req => req.status === 'pending'
      ).length || 0;

      const activeRequests = serviceRequests?.filter(
        req => req.status === 'pending' || req.status === 'in_progress'
      ).length || 0;

      const completedRequests = serviceRequests?.filter(
        req => req.status === 'completed'
      ).length || 0;

      return {
        pendingRequests,
        activeRequests,
        completedRequests,
        totalRequests: serviceRequests?.length || 0
      };
    },
    enabled: !!userId,
    optimistic: true, // These stats don't change very frequently
    select: (data) => data, // Memoize the result
  });
};
