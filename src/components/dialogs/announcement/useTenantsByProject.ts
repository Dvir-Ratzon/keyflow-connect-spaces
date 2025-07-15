
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { dbLogger } from '@/utils/logger';

interface TenantProfile {
  id: string;
  full_name: string;
  email: string;
}

interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  tenant: TenantProfile;
}

export const useTenantsByProject = (projectId: string) => {
  return useQuery({
    queryKey: ['project-tenants', projectId],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!projectId) {
        dbLogger.warn('No projectId provided for tenants fetch');
        return [];
      }

      dbLogger.info('Fetching tenants for project', { projectId });

      try {
        // Step 1: Get contractor ID from current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          dbLogger.warn('No authenticated user for tenant fetch');
          return [];
        }

        // Step 2: Get all project_tenants records for this project
        const { data: projectTenants, error: ptError } = await supabase
          .from('project_tenants')
          .select('id, tenant_id, project_id, unit_number')
          .eq('project_id', projectId);

        dbLogger.debug('Project tenants query result', { 
          projectId, 
          tenantCount: projectTenants?.length || 0, 
          hasError: !!ptError 
        });

        if (ptError) {
          dbLogger.error('Error fetching project_tenants', ptError, { projectId });
          throw ptError;
        }

        if (!projectTenants || projectTenants.length === 0) {
          dbLogger.info('No project_tenants found for project', { projectId });
          return [];
        }

        // Step 3: Get tenant profiles using the security definer function
        const tenantIds = projectTenants.map(pt => pt.tenant_id);
        dbLogger.debug('Fetching tenant profiles', { projectId, tenantIds });

        const { data: profiles, error: profilesError } = await supabase
          .rpc('get_tenant_profiles_for_contractor', {
            contractor_id_param: user.id,
            tenant_ids: tenantIds
          });

        dbLogger.debug('Profiles fetch result', { 
          projectId, 
          profileCount: profiles?.length || 0, 
          hasError: !!profilesError 
        });

        if (profilesError) {
          dbLogger.error('Error fetching profiles via function', profilesError, { projectId, tenantIds });
          throw profilesError;
        }

        if (!profiles || profiles.length === 0) {
          dbLogger.warn('No profiles found via function', { projectId, tenantIds });
          return [];
        }

        // Step 4: Combine the data - only include tenants with complete profiles
        const result: TenantWithProjectData[] = [];
        
        for (const pt of projectTenants) {
          const profile = profiles.find(p => p.id === pt.tenant_id);
          
          if (profile && profile.full_name && profile.email) {
            result.push({
              id: pt.id,
              tenant_id: pt.tenant_id,
              project_id: pt.project_id,
              unit_number: pt.unit_number,
              tenant: {
                id: profile.id,
                full_name: profile.full_name,
                email: profile.email
              }
            });
          } else {
            dbLogger.warn('Skipping tenant due to missing profile or incomplete data', {
              tenantId: pt.tenant_id,
              hasProfile: !!profile,
              projectId
            });
          }
        }

        dbLogger.info('Tenants fetch completed', { 
          projectId, 
          validTenants: result.length, 
          totalProjectTenants: projectTenants.length 
        });

        return result;
      } catch (error) {
        dbLogger.error('Error in useTenantsByProject', error, { projectId });
        throw error;
      }
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};
