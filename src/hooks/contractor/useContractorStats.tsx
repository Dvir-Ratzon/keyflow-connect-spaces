
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ContractorStats } from './types';

export const useContractorStats = (contractorId?: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["contractor-stats", contractorId],
    queryFn: async (): Promise<ContractorStats> => {
      if (!contractorId) {
        return { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 };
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
          return { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 };
        }

        return {
          totalTenants: stats.total_tenants || 0,
          totalProjects: stats.total_projects || 0,
          totalServiceRequests: stats.total_service_requests || 0,
          totalDocuments: stats.total_documents || 0
        };
      } catch (error) {
        console.error('Error fetching contractor stats:', error);
        return { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 };
      }
    },
    enabled: !!contractorId && enabled,
  });
};
