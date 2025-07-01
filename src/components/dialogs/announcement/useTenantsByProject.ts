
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

      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          id,
          tenant_id,
          project_id,
          unit_number,
          tenant:profiles!project_tenants_tenant_id_fkey (
            id,
            full_name,
            email
          )
        `)
        .eq('project_id', projectId);

      if (error) {
        console.error('Error fetching tenants:', error);
        throw error;
      }

      console.log('Raw tenants data:', data);

      // Transform the data to match our interface
      const validTenants = (data || [])
        .filter(item => item.tenant && item.tenant.full_name && item.tenant.email)
        .map(item => ({
          id: item.id,
          tenant_id: item.tenant_id,
          project_id: item.project_id,
          unit_number: item.unit_number,
          tenant: {
            id: item.tenant.id,
            full_name: item.tenant.full_name,
            email: item.tenant.email
          }
        }));

      console.log('Processed tenants:', validTenants);

      if (validTenants.length === 0) {
        console.warn('No tenants found for project', projectId, 'Raw data:', data);
      }

      return validTenants;
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
