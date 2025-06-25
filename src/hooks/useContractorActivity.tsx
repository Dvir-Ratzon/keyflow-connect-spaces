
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
      if (!userId) return [];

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

      const { data: requests } = await requestsQuery;

      const activities = (requests || []).map(request => ({
        id: request.id,
        type: 'service_request' as const,
        title: request.title,
        description: `${request.category} - ${request.description.substring(0, 50)}...`,
        time: request.created_at,
        status: request.status,
        priority: (request.priority === 'urgent' ? 'high' : request.priority) as 'low' | 'medium' | 'high'
      }));

      return activities;
    },
    enabled: !!userId
  });
};
