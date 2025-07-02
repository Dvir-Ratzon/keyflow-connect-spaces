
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
        // Step 1: Get all project_tenants for contractor's projects with project data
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
        console.log('📋 Sample project_tenant data:', projectTenantsData[0]);

        // Step 2: Get unique tenant IDs and fetch their profiles including apartment_number
        const tenantIds = [...new Set(projectTenantsData.map(pt => pt.tenant_id))];
        console.log('👥 Unique tenant IDs to fetch profiles for:', tenantIds);

        // Try to fetch profiles directly first - including apartment_number
        const { data: tenantProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at, role, apartment_number')
          .in('id', tenantIds);

        console.log('👤 Direct profiles query result:', {
          data: tenantProfiles,
          error: profilesError,
          count: tenantProfiles?.length || 0
        });

        // If direct query failed or returned no results, try the security definer function
        let finalProfiles = tenantProfiles;
        if (!tenantProfiles || tenantProfiles.length === 0) {
          console.log('🔄 Trying security definer function for profiles...');
          
          const { data: functionProfiles, error: functionError } = await supabase
            .rpc('get_tenant_profiles_for_contractor', {
              contractor_id_param: contractorId,
              tenant_ids: tenantIds
            });

          console.log('🔧 Function profiles result:', {
            data: functionProfiles,
            error: functionError,
            count: functionProfiles?.length || 0
          });

          if (functionError) {
            console.error('❌ Error from function:', functionError);
          } else {
            // Add apartment_number field to function profiles since the RPC doesn't return it
            const profilesWithApartment = functionProfiles?.map(profile => ({
              ...profile,
              apartment_number: undefined // Will be fetched separately if needed
            }));
            finalProfiles = profilesWithApartment;
          }
        }

        console.log('✅ Final tenant profiles to use:', finalProfiles?.length || 0);
        if (finalProfiles && finalProfiles.length > 0) {
          console.log('✅ Sample profile:', finalProfiles[0]);
        }

        // Step 3: Build a map for efficient profile lookup
        const profileMap = new Map(
          (finalProfiles || []).map(profile => [profile.id.trim(), profile])
        );

        console.log('🗺️ Profile map size:', profileMap.size);
        console.log('🗺️ Profile map keys:', Array.from(profileMap.keys()));

        // Step 4: Combine data and log each tenant
        const result: TenantWithProjectData[] = projectTenantsData.map(pt => {
          const trimmedTenantId = (pt.tenant_id || '').trim();
          const profileData = profileMap.get(trimmedTenantId);
          if (!profileData) {
            console.warn(`⚠️ No profile found for tenant_id: '${pt.tenant_id}' (trimmed: '${trimmedTenantId}')`, {
              availableProfileIds: Array.from(profileMap.keys())
            });
          }
          console.log(`👤 Processing tenant ${pt.tenant_id}:`, {
            hasProfile: !!profileData,
            profileFullName: profileData?.full_name,
            profileEmail: profileData?.email,
            apartmentNumber: profileData?.apartment_number
          });

          return {
            id: pt.id,
            tenant_id: pt.tenant_id,
            project_id: pt.project_id,
            unit_number: pt.unit_number,
            joined_at: pt.joined_at,
            tenant: profileData ? {
              id: profileData.id,
              full_name: profileData.full_name,
              email: profileData.email,
              phone: profileData.phone,
              created_at: profileData.created_at,
              apartment_number: profileData.apartment_number, // Include apartment_number here
            } : null,
            project: pt.projects ? {
              id: pt.projects.id,
              name: pt.projects.name,
              address: pt.projects.address,
              contractor_id: pt.projects.contractor_id
            } : null
          };
        });

        console.log('✅ Final combined tenant data:', result.length, 'entries');
        console.log('✅ Sample result with tenant data:', result.find(r => r.tenant?.full_name));
        console.log('✅ Results without tenant data:', result.filter(r => !r.tenant?.full_name).length);
        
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
