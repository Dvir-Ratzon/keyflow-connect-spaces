
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface StatsData {
  activeTenantsCount: number;
  completedRequestsCount: number;
  pendingRequestsCount: number;
  highPriorityRequestsCount: number;
}

export const useContractorStats = (userId?: string, selectedProjectId: string = 'all', projects: any[] = []) => {
  return useQuery({
    queryKey: ['contractor-dashboard-stats', userId, selectedProjectId],
    queryFn: async (): Promise<StatsData> => {
      if (!userId) return {
        activeTenantsCount: 0,
        completedRequestsCount: 0,
        pendingRequestsCount: 0,
        highPriorityRequestsCount: 0
      };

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

      const { count: activeTenantsCount } = await tenantsQuery;

      // Get service requests stats
      let requestsQuery = supabase
        .from('service_requests')
        .select('status, priority');

      if (selectedProjectId !== 'all') {
        requestsQuery = requestsQuery.eq('project_id', selectedProjectId);
      } else {
        requestsQuery = requestsQuery.eq('contractor_id', userId);
      }

      const { data: serviceRequests } = await requestsQuery;

      const completedRequestsCount = serviceRequests?.filter(req => req.status === 'completed').length || 0;
      const pendingRequestsCount = serviceRequests?.filter(req => req.status === 'pending' || req.status === 'in_progress').length || 0;
      const highPriorityRequestsCount = serviceRequests?.filter(req => req.priority === 'high' || req.priority === 'urgent').length || 0;

      return {
        activeTenantsCount: activeTenantsCount || 0,
        completedRequestsCount,
        pendingRequestsCount,
        highPriorityRequestsCount
      };
    },
    enabled: !!userId && projects.length >= 0
  });
};
