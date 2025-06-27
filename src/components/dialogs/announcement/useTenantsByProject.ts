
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
          *,
          tenant:profiles!project_tenants_tenant_id_fkey(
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

      console.log('Fetched tenants data:', data);
      
      // Filter out tenants with null tenant data
      const validTenants = (data || []).filter(t => t.tenant !== null) as TenantWithProjectData[];
      
      console.log('Valid tenants after filtering:', validTenants);
      
      return validTenants;
    },
    enabled: !!projectId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
