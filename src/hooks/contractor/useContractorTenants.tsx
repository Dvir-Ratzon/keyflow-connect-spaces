
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface TenantWithProject {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  joined_at: string;
  tenant_profile?: {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
    created_at: string;
  };
  project?: {
    id: string;
    name: string;
    address: string;
  };
}

export const useContractorTenants = (contractorId?: string) => {
  return useQuery({
    queryKey: ["contractor-tenants", contractorId],
    queryFn: async (): Promise<TenantWithProject[]> => {
      if (!contractorId) return [];
      
      console.log('🔍 Fetching tenants for contractor:', contractorId);
      
      try {
        // קבלת כל הדיירים עם פרטי הפרויקט
        const { data: projectTenants, error: projectTenantsError } = await supabase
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
          console.error('❌ Error fetching project tenants:', projectTenantsError);
          throw projectTenantsError;
        }

        if (!projectTenants || projectTenants.length === 0) {
          console.log('⚠️ No tenants found for contractor');
          return [];
        }

        console.log('📋 Found project tenants:', projectTenants.length);

        // קבלת פרופילי הדיירים
        const tenantIds = [...new Set(projectTenants.map(pt => pt.tenant_id))];
        console.log('👥 Fetching profiles for tenant IDs:', tenantIds);

        const { data: tenantProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at')
          .in('id', tenantIds);

        if (profilesError) {
          console.error('❌ Error fetching tenant profiles:', profilesError);
        }

        console.log('👤 Fetched tenant profiles:', tenantProfiles?.length || 0);

        // יצירת מפה של הפרופילים
        const profilesMap = new Map(
          (tenantProfiles || []).map(profile => [profile.id, profile])
        );

        // שילוב הנתונים
        const result: TenantWithProject[] = projectTenants.map(pt => ({
          id: pt.id,
          tenant_id: pt.tenant_id,
          project_id: pt.project_id,
          unit_number: pt.unit_number,
          joined_at: pt.joined_at,
          tenant_profile: profilesMap.get(pt.tenant_id),
          project: pt.projects ? {
            id: pt.projects.id,
            name: pt.projects.name,
            address: pt.projects.address
          } : undefined
        }));

        console.log('✅ Final tenant data:', result.length, 'entries');
        console.log('📊 Tenants with profiles:', result.filter(t => t.tenant_profile).length);
        console.log('📊 Tenants without profiles:', result.filter(t => !t.tenant_profile).length);
        
        return result;
      } catch (error) {
        console.error('❌ Error in contractor tenants fetch:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
