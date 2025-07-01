
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
  } | null;
}

export const useTenantsByProject = (projectId: string) => {
  return useQuery({
    queryKey: ['project-tenants', projectId],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!projectId) {
        console.log('No projectId provided');
        return [];
      }

      console.log('Fetching tenants for project:', projectId);

      try {
        // Get project_tenants records for this project
        const { data: projectTenantsData, error: projectTenantsError } = await supabase
          .from('project_tenants')
          .select('id, tenant_id, project_id, unit_number')
          .eq('project_id', projectId);

        console.log('Project tenants query result:', {
          data: projectTenantsData,
          error: projectTenantsError
        });

        if (projectTenantsError) {
          console.error('Error fetching project_tenants:', projectTenantsError);
          throw projectTenantsError;
        }

        if (!projectTenantsData || projectTenantsData.length === 0) {
          console.log('No project_tenants found for project:', projectId);
          return [];
        }

        // Extract tenant IDs
        const tenantIds = projectTenantsData.map(pt => pt.tenant_id);
        console.log('Tenant IDs found:', tenantIds);

        // Get profile data for these tenants
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', tenantIds)
          .eq('role', 'tenant'); // Make sure we only get tenant profiles

        console.log('Profiles query result:', {
          data: profilesData,
          error: profilesError
        });

        if (profilesError) {
          console.error('Error fetching profiles:', profilesError);
          throw profilesError;
        }

        if (!profilesData || profilesData.length === 0) {
          console.log('No profiles found for tenant IDs:', tenantIds);
          return [];
        }

        // Combine the data
        const result = projectTenantsData.map(pt => {
          const profile = profilesData.find(p => p.id === pt.tenant_id);
          
          if (!profile) {
            console.warn(`No profile found for tenant_id: ${pt.tenant_id}`);
            return null;
          }

          if (!profile.full_name || !profile.email) {
            console.warn(`Incomplete profile data for tenant_id: ${pt.tenant_id}`, profile);
            return null;
          }

          return {
            id: pt.id,
            tenant_id: pt.tenant_id,
            project_id: pt.project_id,
            unit_number: pt.unit_number,
            tenant: {
              id: profile.id,
              full_name: profile.full_name,
              email: profile.email
            }
          };
        }).filter(Boolean) as TenantWithProjectData[];

        console.log('Final result - tenants with profiles:', result);

        if (result.length === 0) {
          console.warn('No valid tenant-profile combinations found');
        }

        return result;

      } catch (error) {
        console.error('Error in useTenantsByProject:', error);
        throw error;
      }
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Only retry once on failure
  });
};
