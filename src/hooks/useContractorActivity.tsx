
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ActivityItem {
  id: string;
  type: 'service_request' | 'announcement' | 'tenant_joined';
  title: string;
  description: string;
  time: string;
  status?: string;
  priority?: 'low' | 'medium' | 'high';
}

export const useContractorActivity = (userId?: string, selectedProjectId: string = 'all') => {
  return useQuery({
    queryKey: ['contractor-recent-activity', userId, selectedProjectId],
    queryFn: async (): Promise<ActivityItem[]> => {
      if (!userId) {
        console.log('No userId provided for activity');
        return [];
      }

      console.log('Fetching contractor activity for:', userId, 'project:', selectedProjectId);

      try {
        // Get recent service requests
        let requestsQuery = supabase
          .from('service_requests')
          .select(`
            id,
            title,
            description,
            status,
            priority,
            created_at,
            category
          `)
          .order('created_at', { ascending: false })
          .limit(10);

        if (selectedProjectId !== 'all') {
          requestsQuery = requestsQuery.eq('project_id', selectedProjectId);
        } else {
          requestsQuery = requestsQuery.eq('contractor_id', userId);
        }

        const { data: requests, error } = await requestsQuery;

        if (error) {
          console.error('Error fetching recent activity:', error);
          throw error;
        }

        const activities = (requests || []).map(request => ({
          id: request.id,
          type: 'service_request' as const,
          title: request.title,
          description: `${request.category} - ${request.description.substring(0, 50)}...`,
          time: request.created_at,
          status: request.status,
          priority: (request.priority === 'urgent' ? 'high' : request.priority) as 'low' | 'medium' | 'high'
        }));

        console.log('Successfully fetched contractor activity:', activities.length);
        return activities;
      } catch (error) {
        console.error('Contractor activity fetch error:', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      console.log('Retrying contractor activity fetch, attempt:', failureCount + 1);
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });
};
