
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { TenantWithProjectData } from './types';
import { contractorLogger } from '@/utils/logger';

export const useContractorTenants = (contractorId?: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["contractor-all-tenants", contractorId],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!contractorId) return [];
      
      contractorLogger.debug('Starting tenant fetch for contractor', { contractorId });
      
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
          contractorLogger.error('Error fetching project_tenants', projectTenantsError, { contractorId });
          throw projectTenantsError;
        }

        if (!projectTenantsData || projectTenantsData.length === 0) {
          contractorLogger.warn('No project_tenants found for contractor', { contractorId });
          return [];
        }

        contractorLogger.debug('Found project_tenants', { count: projectTenantsData.length, contractorId });

        // Step 2: Get unique tenant IDs and fetch their profiles including apartment_number
        const tenantIds = [...new Set(projectTenantsData.map(pt => pt.tenant_id))];
        contractorLogger.debug('Unique tenant IDs to fetch profiles for', { tenantIds, count: tenantIds.length });

        // Try to fetch profiles directly first - including apartment_number
        const { data: tenantProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at, role, apartment_number')
          .in('id', tenantIds);

        contractorLogger.debug('Direct profiles query result', {
          data: tenantProfiles,
          error: profilesError,
          count: tenantProfiles?.length || 0
        });

        // If direct query failed or returned no results, try the security definer function
        let finalProfiles = tenantProfiles;
        if (!tenantProfiles || tenantProfiles.length === 0) {
          contractorLogger.debug('Trying security definer function for profiles');
          
          const { data: functionProfiles, error: functionError } = await supabase
            .rpc('get_tenant_profiles_for_contractor', {
              contractor_id_param: contractorId,
              tenant_ids: tenantIds
            });

          contractorLogger.debug('Function profiles result', {
            data: functionProfiles,
            error: functionError,
            count: functionProfiles?.length || 0
          });

          if (functionError) {
            contractorLogger.error('Error from function', functionError);
          } else {
            finalProfiles = functionProfiles;
          }
        }

        contractorLogger.debug('Final tenant profiles to use', { count: finalProfiles?.length || 0 });
        if (finalProfiles && finalProfiles.length > 0) {
          contractorLogger.debug('Sample profile', finalProfiles[0]);
        }

        // Step 3: Build a map for efficient profile lookup
        const profileMap = new Map(
          (finalProfiles || []).map(profile => [profile.id.trim(), profile])
        );

        contractorLogger.debug('Profile map size', { size: profileMap.size });

        // Step 4: Combine data and log each tenant
        const result: TenantWithProjectData[] = projectTenantsData.map(pt => {
          const trimmedTenantId = (pt.tenant_id || '').trim();
          const profileData = profileMap.get(trimmedTenantId);
          if (!profileData) {
            contractorLogger.warn('No profile found for tenant_id', { 
              tenant_id: pt.tenant_id,
              trimmedTenantId,
              availableProfileIds: Array.from(profileMap.keys())
            });
          }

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
              apartment_number: profileData.apartment_number,
            } : null,
            project: pt.projects ? {
              id: pt.projects.id,
              name: pt.projects.name,
              address: pt.projects.address,
              contractor_id: pt.projects.contractor_id
            } : null
          };
        });

        contractorLogger.info('Final combined tenant data', { count: result.length });
        contractorLogger.debug('Sample result with tenant data', result.find(r => r.tenant?.full_name));
        
        return result;
      } catch (error) {
        contractorLogger.error('Error in contractor tenant data fetch', error);
        throw error;
      }
    },
    enabled: !!contractorId && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes - tenant data doesn't change frequently
    gcTime: 5 * 60 * 1000, // Reduced to 5 minutes
    retry: (failureCount, error) => {
      contractorLogger.debug('Retrying contractor tenants fetch', { attempt: failureCount + 1 });
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
