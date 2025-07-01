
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

      // Step 1: Get all project_tenants records for this project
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

      // Step 2: Get tenant profiles for all tenant IDs
      const tenantIds = projectTenants.map(pt => pt.tenant_id);
      console.log('👥 Tenant IDs to fetch:', tenantIds);

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', tenantIds)
        .eq('role', 'tenant');

      console.log('👤 Profiles data:', { profiles, profilesError });

      if (profilesError) {
        console.error('❌ Error fetching profiles:', profilesError);
        throw profilesError;
      }

      if (!profiles || profiles.length === 0) {
        console.log('⚠️ No profiles found for tenant IDs:', tenantIds);
        return [];
      }

      // Step 3: Combine the data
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
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
};
