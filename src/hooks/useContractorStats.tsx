
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface StatsData {
  activeTenantsCount: number;
  completedRequestsCount: number;
  pendingRequestsCount: number;
  highPriorityRequestsCount: number;
  unreadMessagesCount?: number;
}

export const useContractorStats = (userId?: string, selectedProjectId: string = 'all', projects: any[] = []) => {
  return useQuery({
    queryKey: ['contractor-dashboard-stats', userId, selectedProjectId],
    queryFn: async (): Promise<StatsData> => {
      if (!userId) {
        console.log('No userId provided for stats');
        return {
          activeTenantsCount: 0,
          completedRequestsCount: 0,
          pendingRequestsCount: 0,
          highPriorityRequestsCount: 0,
          unreadMessagesCount: 0
        };
      }

      console.log('Fetching contractor stats for:', userId, 'project:', selectedProjectId);

      try {
        // Get tenants count
        let tenantsQuery = supabase
          .from('project_tenants')
          .select('*', { count: 'exact', head: true });

        if (selectedProjectId !== 'all') {
          tenantsQuery = tenantsQuery.eq('project_id', selectedProjectId);
        } else {
          // Filter by contractor's projects
          const contractorProjects = projects.map(p => p.id);
          if (contractorProjects.length > 0) {
            tenantsQuery = tenantsQuery.in('project_id', contractorProjects);
          }
        }

        const { count: activeTenantsCount, error: tenantsError } = await tenantsQuery;

        if (tenantsError) {
          console.error('Error fetching tenants count:', tenantsError);
          throw tenantsError;
        }

        // Get service requests stats
        let requestsQuery = supabase
          .from('service_requests')
          .select('status, priority');

        if (selectedProjectId !== 'all') {
          requestsQuery = requestsQuery.eq('project_id', selectedProjectId);
        } else {
          requestsQuery = requestsQuery.eq('contractor_id', userId);
        }

        const { data: serviceRequests, error: requestsError } = await requestsQuery;

        if (requestsError) {
          console.error('Error fetching service requests:', requestsError);
          throw requestsError;
        }

        // Get unread messages count
        let messagesQuery = supabase
          .from('tenant_contractor_messages')
          .select('id', { count: 'exact', head: true })
          .eq('contractor_id', userId)
          .eq('is_read', false);

        if (selectedProjectId !== 'all') {
          messagesQuery = messagesQuery.eq('project_id', selectedProjectId);
        }

        const { count: unreadMessagesCount, error: messagesError } = await messagesQuery;

        // Don't throw error for messages, just log it
        if (messagesError) {
          console.error('Error fetching messages count:', messagesError);
        }

        const completedRequestsCount = serviceRequests?.filter(req => req.status === 'completed').length || 0;
        const pendingRequestsCount = serviceRequests?.filter(req => req.status === 'pending' || req.status === 'in_progress').length || 0;
        const highPriorityRequestsCount = serviceRequests?.filter(req => req.priority === 'high' || req.priority === 'urgent').length || 0;

        const stats = {
          activeTenantsCount: activeTenantsCount || 0,
          completedRequestsCount,
          pendingRequestsCount,
          highPriorityRequestsCount,
          unreadMessagesCount: unreadMessagesCount || 0
        };

        console.log('Successfully fetched contractor stats:', stats);
        return stats;
      } catch (error) {
        console.error('Contractor stats fetch error:', error);
        throw error;
      }
    },
    enabled: !!userId && projects.length >= 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      console.log('Retrying contractor stats fetch, attempt:', failureCount + 1);
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });
};
