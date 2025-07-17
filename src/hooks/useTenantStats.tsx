
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useTenantStats = () => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['tenant-stats', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;

      // Get tenant's service requests statistics
      const { data: serviceRequests, error } = await supabase
        .from('service_requests')
        .select('status')
        .eq('tenant_id', profile.id);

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
    enabled: !!profile?.id,
    staleTime: 10 * 60 * 1000, // 10 minutes - tenant stats don't change frequently
    gcTime: 20 * 60 * 1000, // 20 minutes
  });
};
