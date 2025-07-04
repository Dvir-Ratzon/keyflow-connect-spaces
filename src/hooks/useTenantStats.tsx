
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
      const { data: serviceRequests, error: srError } = await supabase
        .from('service_requests')
        .select('status')
        .eq('tenant_id', profile.id);

      if (srError) {
        console.error('Error fetching tenant stats:', srError);
        throw srError;
      }

      // Get tenant's messages count
      const { data: messages, error: msgError } = await supabase
        .from('tenant_contractor_messages')
        .select('id')
        .eq('tenant_id', profile.id);

      if (msgError) {
        console.error('Error fetching tenant messages:', msgError);
        // Don't throw error, just continue without messages count
      }

      const activeRequests = serviceRequests?.filter(
        req => req.status === 'pending' || req.status === 'in_progress'
      ).length || 0;

      const completedRequests = serviceRequests?.filter(
        req => req.status === 'completed'
      ).length || 0;

      return {
        activeRequests,
        completedRequests,
        totalRequests: serviceRequests?.length || 0,
        messagesSent: messages?.length || 0
      };
    },
    enabled: !!profile?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
