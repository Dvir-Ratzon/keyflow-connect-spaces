
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { tenantLogger } from '@/utils/logger';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'] & {
  project?: {
    id: string;
    name: string;
  };
  service_request_files?: Array<{
    id: string;
    file_name: string;
    file_url: string;
    file_type: string | null;
    file_size: number | null;
  }>;
};

export const useTenantServiceRequests = (tenantId?: string) => {
  return useQuery({
    queryKey: ["tenant-service-requests", tenantId],
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (!tenantId) return [];

      tenantLogger.info('Fetching service requests for tenant', { tenantId });

      try {
        const { data, error } = await supabase
          .from('service_requests')
          .select(`
            *,
            project:projects!service_requests_project_id_fkey (
              id,
              name
            ),
            service_request_files (
              id,
              file_name,
              file_url,
              file_type,
              file_size
            )
          `)
          .eq('tenant_id', tenantId)
          .order('created_at', { ascending: false });

        if (error) {
          tenantLogger.error('Error fetching tenant service requests', error);
          throw error;
        }

        tenantLogger.info('Successfully fetched tenant service requests', { count: data?.length || 0 });
        return data || [];
      } catch (error) {
        tenantLogger.error('Tenant service requests fetch error', error);
        throw error;
      }
    },
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
