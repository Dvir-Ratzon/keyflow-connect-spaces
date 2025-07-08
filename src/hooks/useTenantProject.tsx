
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useTenantProject = () => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['tenant-project', profile?.id],
    queryFn: async () => {
      if (!profile?.id || profile.role !== 'tenant') return null;

      const { data: projectTenant, error: ptError } = await supabase
        .from('project_tenants')
        .select(`
          *,
          project:projects!inner(
            *,
            contractor:profiles!projects_contractor_id_fkey(
              id,
              full_name,
              company_name,
              company_logo_url,
              favicon_url,
              company_email,
              company_phone,
              company_website,
              company_address
            )
          )
        `)
        .eq('tenant_id', profile.id)
        .single();

      if (ptError) {
        console.error('Error fetching tenant project:', ptError);
        return null;
      }

      return projectTenant;
    },
    enabled: !!profile?.id && profile.role === 'tenant',
  });
};
