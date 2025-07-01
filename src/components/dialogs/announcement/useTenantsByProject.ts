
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
      if (!projectId) return [];

      console.log('Fetching tenants for project:', projectId);

      // First, let's try a simple query to see what we get
      const { data: rawData, error } = await supabase
        .from('project_tenants')
        .select('*')
        .eq('project_id', projectId);

      console.log('Raw project_tenants data:', rawData);
      console.log('Project_tenants error:', error);

      if (error) {
        console.error('Error fetching project_tenants:', error);
        throw error;
      }

      if (!rawData || rawData.length === 0) {
        console.warn('No project_tenants found for project:', projectId);
        return [];
      }

      // Now let's get the tenant profiles for each tenant_id
      const tenantIds = rawData.map(pt => pt.tenant_id);
      console.log('Tenant IDs to fetch:', tenantIds);

      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', tenantIds);

      console.log('Profiles data:', profilesData);
      console.log('Profiles error:', profilesError);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw profilesError;
      }

      // Combine the data
      const combinedData = rawData.map(pt => {
        const profile = profilesData?.find(p => p.id === pt.tenant_id);
        return {
          id: pt.id,
          tenant_id: pt.tenant_id,
          project_id: pt.project_id,
          unit_number: pt.unit_number,
          tenant: profile ? {
            id: profile.id,
            full_name: profile.full_name,
            email: profile.email
          } : null
        };
      }).filter(item => item.tenant && item.tenant.full_name && item.tenant.email);

      console.log('Final processed tenants:', combinedData);

      if (combinedData.length === 0) {
        console.warn('No valid tenants found after processing for project', projectId);
      }

      return combinedData;
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
