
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
        // Get contractor's project IDs first
        const { data: projectIds, error: projectError } = await supabase
          .from('projects')
          .select('id')
          .eq('contractor_id', contractorId);

        if (projectError) {
          console.error('Error fetching project IDs:', projectError);
          throw projectError;
        }

        const projectIdArray = (projectIds || []).map(p => p.id);

        // Get total tenants through projects
        const { count: tenantsCount } = await supabase
          .from('project_tenants')
          .select('id', { count: 'exact' })
          .in('project_id', projectIdArray);

        // Get total projects
        const { count: projectsCount } = await supabase
          .from('projects')
          .select('id', { count: 'exact' })
          .eq('contractor_id', contractorId);

        // Get total service requests through projects
        const { count: serviceRequestsCount } = await supabase
          .from('service_requests')
          .select('id', { count: 'exact' })
          .eq('contractor_id', contractorId);

        // Get total documents through projects
        const { count: documentsCount } = await supabase
          .from('tenant_documents')
          .select('id', { count: 'exact' })
          .in('project_id', projectIdArray);

        return {
          totalTenants: tenantsCount || 0,
          totalProjects: projectsCount || 0,
          totalServiceRequests: serviceRequestsCount || 0,
          totalDocuments: documentsCount || 0
        };
      } catch (error) {
        console.error('Error fetching contractor stats:', error);
        return { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 };
      }
    },
    enabled: !!contractorId && enabled,
  });
};
