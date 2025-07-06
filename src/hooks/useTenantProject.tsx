
import { useOptimizedQuery } from '@/hooks/useOptimizedQuery';
import { supabase } from '@/integrations/supabase/client';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';

export const useTenantProject = () => {
  const { userId } = useOptimizedAuth();

  return useOptimizedQuery({
    queryKey: ['tenant-project', userId],
    queryFn: async () => {
      if (!userId) return null;

      const { data: projectTenant, error } = await supabase
        .from('project_tenants')
        .select(`
          project:project_id (
            id,
            name,
            address,
            contractor:contractor_id (
              id,
              company_name,
              company_logo_url,
              full_name
            )
          )
        `)
        .eq('tenant_id', userId)
        .limit(1)
        .single();

      if (error) {
        console.error('Error fetching tenant project:', error);
        return null;
      }

      return projectTenant?.project || null;
    },
    enabled: !!userId,
    optimistic: true, // Project data doesn't change frequently
  });
};
