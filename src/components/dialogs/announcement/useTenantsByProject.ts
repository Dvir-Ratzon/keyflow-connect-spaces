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
          project_id,
          tenant_id,
          unit_number,
          tenant:profiles!project_tenants_tenant_id_fkey(id, full_name, email)
        `)
        .eq('project_id', projectId);

      // DEBUG LOG
      console.log('Raw tenants data:', data);

      if (error) {
        console.error('Error fetching tenants:', error);
        throw error;
      }

      // Filter out tenants with null or missing profile data
      const validTenants = (data || [])
        .filter(t => t.tenant && t.tenant.full_name && t.tenant.email)
        .map(t => ({
          id: t.id,
          tenant_id: t.tenant_id,
          project_id: t.project_id,
          unit_number: t.unit_number,
          tenant: t.tenant
        }));
      if (validTenants.length === 0) {
        console.warn('No tenants found for project', projectId, 'Raw data:', data);
      }
      return validTenants;
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
