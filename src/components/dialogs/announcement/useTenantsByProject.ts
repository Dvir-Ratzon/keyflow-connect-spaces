
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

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
        console.log('❌ No projectId provided');
        return [];
      }

      console.log('🔍 Fetching tenants for project:', projectId);

      try {
        // Step 1: Get contractor ID from current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          console.log('❌ No authenticated user');
          return [];
        }

        // Step 2: Get all project_tenants records for this project
        const { data: projectTenants, error: ptError } = await supabase
          .from('project_tenants')
          .select('id, tenant_id, project_id, unit_number')
          .eq('project_id', projectId);

        console.log('📋 Project tenants raw data:', { projectTenants, ptError });

        if (ptError) {
          console.error('❌ Error fetching project_tenants:', ptError);
          throw ptError;
        }

        if (!projectTenants || projectTenants.length === 0) {
          console.log('⚠️ No project_tenants found for project:', projectId);
          return [];
        }

        // Step 3: Get tenant profiles using the security definer function
        const tenantIds = projectTenants.map(pt => pt.tenant_id);
        console.log('👥 Tenant IDs to fetch:', tenantIds);

        const { data: profiles, error: profilesError } = await supabase
          .rpc('get_tenant_profiles_for_contractor', {
            contractor_id_param: user.id,
            tenant_ids: tenantIds
          });

        console.log('👤 Profiles data from function:', { profiles, profilesError });

        if (profilesError) {
          console.error('❌ Error fetching profiles via function:', profilesError);
          throw profilesError;
        }

        if (!profiles || profiles.length === 0) {
          console.log('⚠️ No profiles found via function for tenant IDs:', tenantIds);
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
            console.warn('⚠️ Skipping tenant due to missing profile or incomplete data:', {
              tenant_id: pt.tenant_id,
              profile: profile
            });
          }
        }

        console.log('✅ Final combined result:', result);
        console.log(`📊 Found ${result.length} valid tenants out of ${projectTenants.length} project_tenants`);

        return result;
      } catch (error) {
        console.error('❌ Error in useTenantsByProject:', error);
        throw error;
      }
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};
