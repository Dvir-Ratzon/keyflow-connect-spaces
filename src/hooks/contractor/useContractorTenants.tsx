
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
        // Use a direct join approach to get all data in one query
        const { data: tenantsData, error: tenantsError } = await supabase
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

        if (tenantsError) {
          console.error('❌ Error fetching tenants data:', tenantsError);
          throw tenantsError;
        }

        if (!tenantsData || tenantsData.length === 0) {
          console.log('⚠️ No project_tenants found for contractor:', contractorId);
          return [];
        }

        console.log('📋 Found project_tenants:', tenantsData.length);
        console.log('📋 Project tenants data:', tenantsData);

        // Now fetch profile data for all tenant IDs
        const tenantIds = [...new Set(tenantsData.map(pt => pt.tenant_id))];
        console.log('👥 Unique tenant IDs to fetch profiles for:', tenantIds);

        // Always use the direct query to profiles (skip RPC)
        const { data: directProfiles, error: directError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at, role')
          .in('id', tenantIds);

        let tenantProfiles = [];
        if (directError) {
          console.error('❌ Error fetching profiles directly:', directError);
          tenantProfiles = [];
        } else {
          tenantProfiles = directProfiles || [];
        }

        console.log('👤 Found tenant profiles:', tenantProfiles?.length || 0);
        console.log('👤 Tenant profiles data:', tenantProfiles);

        // Build a map for faster and more robust matching
        type ProfileType = { id: string; full_name: string; email: string; phone?: string; created_at: string; };
        const tenantProfileMap = new Map(
          (tenantProfiles || []).map(tp => [String((tp as ProfileType).id), tp as ProfileType])
        );
        
        // Debug: print the mapping
        console.log('🔗 tenantProfileMap:', Array.from(tenantProfileMap.entries()).map(([id, tp]) => ({ id, full_name: (tp as ProfileType).full_name })));

        const result: TenantWithProjectData[] = tenantsData.map(pt => {
          const tenant = tenantProfileMap.get(String(pt.tenant_id)) as ProfileType | undefined;
          return {
            id: pt.id,
            tenant_id: pt.tenant_id,
            project_id: pt.project_id,
            unit_number: pt.unit_number,
            joined_at: pt.joined_at,
            tenant: tenant ? {
              id: tenant.id,
              full_name: tenant.full_name,
              email: tenant.email,
              phone: tenant.phone,
              created_at: tenant.created_at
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
        console.log('✅ Complete result:', result);
        
        // Debug specific entries
        const rannanCityProject = result.find(r => r.project?.name?.includes('רנן'));
        const davirTenant = result.find(r => r.tenant?.full_name?.includes('דביר'));
        
        console.log('🏢 רנן סיטי project found:', rannanCityProject);
        console.log('👤 דביר רצון tenant found:', davirTenant);
        
        return result;
      } catch (error) {
        console.error('❌ Error in contractor tenant data fetch:', error);
        throw error;
      }
    },
    enabled: !!contractorId && enabled,
  });
};
