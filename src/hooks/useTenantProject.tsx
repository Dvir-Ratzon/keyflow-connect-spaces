
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useTenantProject = () => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['tenant-project', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;

      try {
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
                favicon_url,
                full_name
              )
            )
          `)
          .eq('tenant_id', profile.id)
          .limit(1)
          .maybeSingle();

        if (error) {
          throw error;
        }

        return projectTenant?.project || null;
      } catch (error) {
        console.error('Error fetching tenant project:', error);
        return null;
      }

      return projectTenant?.project || null;
    },
    enabled: !!profile?.id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};
