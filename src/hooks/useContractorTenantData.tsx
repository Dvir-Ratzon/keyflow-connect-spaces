
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  joined_at: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
    created_at: string;
  } | null;
  project: {
    id: string;
    name: string;
    address: string;
    contractor_id: string;
  } | null;
}

interface ContractorStats {
  totalTenants: number;
  totalProjects: number;
  totalServiceRequests: number;
  totalDocuments: number;
}

export const useContractorTenantData = () => {
  const { profile } = useAuth();

  // Get all tenants associated with contractor's projects
  const { data: tenants = [], isLoading: tenantsLoading, error: tenantsError } = useQuery({
    queryKey: ["contractor-all-tenants", profile?.id],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!profile?.id || profile.role !== 'contractor') return [];
      
      console.log('Fetching all tenants for contractor:', profile.id);
      
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          *,
          tenant:profiles!project_tenants_tenant_id_fkey(
            id,
            full_name,
            email,
            phone,
            created_at
          ),
          project:projects!project_tenants_project_id_fkey(
            id,
            name,
            address,
            contractor_id
          )
        `)
        .eq('project.contractor_id', profile.id)
        .order('joined_at', { ascending: false });

      if (error) {
        console.error('Error fetching contractor tenants:', error);
        throw error;
      }

      // Filter out entries where tenant or project data is missing
      const validTenants = (data || []).filter(
        (tenantData: any): tenantData is TenantWithProjectData => 
          tenantData.tenant !== null && 
          tenantData.project !== null &&
          tenantData.project.contractor_id === profile.id
      );
      
      console.log('Valid tenants found:', validTenants.length);
      return validTenants;
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  // Get contractor statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["contractor-stats", profile?.id],
    queryFn: async (): Promise<ContractorStats> => {
      if (!profile?.id || profile.role !== 'contractor') {
        return { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 };
      }

      // Get contractor's project IDs first
      const { data: projectIds, error: projectError } = await supabase
        .from('projects')
        .select('id')
        .eq('contractor_id', profile.id);

      if (projectError) {
        console.error('Error fetching project IDs:', projectError);
        throw projectError;
      }

      const projectIdArray = (projectIds || []).map(p => p.id);

      // Get total tenants through projects
      const { count: tenantsCount } = await supabase
        .from('project_tenants')
        .select('id', { count: 'exact' })
        .in('project_id', projectIdArray);

      // Get total projects
      const { count: projectsCount } = await supabase
        .from('projects')
        .select('id', { count: 'exact' })
        .eq('contractor_id', profile.id);

      // Get total service requests through projects
      const { count: serviceRequestsCount } = await supabase
        .from('service_requests')
        .select('id', { count: 'exact' })
        .eq('contractor_id', profile.id);

      // Get total documents through projects
      const { count: documentsCount } = await supabase
        .from('tenant_documents')
        .select('id', { count: 'exact' })
        .in('project_id', projectIdArray);

      return {
        totalTenants: tenantsCount || 0,
        totalProjects: projectsCount || 0,
        totalServiceRequests: serviceRequestsCount || 0,
        totalDocuments: documentsCount || 0
      };
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  return {
    tenants,
    stats: stats || { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 },
    isLoading: tenantsLoading || statsLoading,
    error: tenantsError
  };
};
