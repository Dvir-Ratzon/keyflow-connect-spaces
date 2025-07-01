
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { TenantWithProjectData } from './types';

export const useContractorTenants = (contractorId?: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["contractor-all-tenants", contractorId],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!contractorId) return [];
      
      console.log('🔍 Starting tenant fetch for contractor:', contractorId);
      
      try {
        // Step 1: Get all project_tenants for contractor's projects
        const { data: projectTenantsData, error: projectTenantsError } = await supabase
          .from('project_tenants')
          .select(`
            id,
            tenant_id,
            project_id,
            unit_number,
            joined_at,
            projects!inner(
              id,
              name,
              address,
              contractor_id
            )
          `)
          .eq('projects.contractor_id', contractorId);

        if (projectTenantsError) {
          console.error('❌ Error fetching project_tenants:', projectTenantsError);
          throw projectTenantsError;
        }

        if (!projectTenantsData || projectTenantsData.length === 0) {
          console.log('⚠️ No project_tenants found for contractor:', contractorId);
          return [];
        }

        console.log('📋 Found project_tenants:', projectTenantsData.length);

        // Step 2: Get unique tenant IDs and fetch their profiles
        const tenantIds = [...new Set(projectTenantsData.map(pt => pt.tenant_id))];
        console.log('👥 Unique tenant IDs to fetch profiles for:', tenantIds);

        const { data: tenantProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at, role')
          .in('id', tenantIds);

        if (profilesError) {
          console.error('❌ Error fetching tenant profiles:', profilesError);
          // Don't throw error, just use empty profiles array
        }

        console.log('👤 Found tenant profiles:', tenantProfiles?.length || 0);

        // Step 3: Build a map for efficient profile lookup
        const profileMap = new Map(
          (tenantProfiles || []).map(profile => [profile.id, profile])
        );

        // Step 4: Combine data
        const result: TenantWithProjectData[] = projectTenantsData.map(pt => ({
          id: pt.id,
          tenant_id: pt.tenant_id,
          project_id: pt.project_id,
          unit_number: pt.unit_number,
          joined_at: pt.joined_at,
          tenant: profileMap.get(pt.tenant_id) ? {
            id: profileMap.get(pt.tenant_id)!.id,
            full_name: profileMap.get(pt.tenant_id)!.full_name,
            email: profileMap.get(pt.tenant_id)!.email,
            phone: profileMap.get(pt.tenant_id)!.phone,
            created_at: profileMap.get(pt.tenant_id)!.created_at,
          } : null,
          project: pt.projects ? {
            id: pt.projects.id,
            name: pt.projects.name,
            address: pt.projects.address,
            contractor_id: pt.projects.contractor_id
          } : null
        }));

        console.log('✅ Final combined tenant data:', result.length, 'entries');
        console.log('✅ Sample result:', result[0]);
        
        return result;
      } catch (error) {
        console.error('❌ Error in contractor tenant data fetch:', error);
        throw error;
      }
    },
    enabled: !!contractorId && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error) => {
      console.log('Retrying contractor tenants fetch, attempt:', failureCount + 1);
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
