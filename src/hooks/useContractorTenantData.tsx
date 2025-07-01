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
  const { data: tenants = [], isLoading: tenantsLoading, error: tenantsError, refetch } = useQuery({
    queryKey: ["contractor-all-tenants", profile?.id],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!profile?.id || profile.role !== 'contractor') return [];
      
      console.log('🔍 Starting tenant fetch for contractor:', profile.id);
      
      try {
        // Use a direct join approach to get all data in one query
        const { data: tenantsData, error: tenantsError } = await supabase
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
          .eq('projects.contractor_id', profile.id);

        if (tenantsError) {
          console.error('❌ Error fetching tenants data:', tenantsError);
          throw tenantsError;
        }

        if (!tenantsData || tenantsData.length === 0) {
          console.log('⚠️ No project_tenants found for contractor:', profile.id);
          return [];
        }

        console.log('📋 Found project_tenants:', tenantsData.length);
        console.log('📋 Project tenants data:', tenantsData);

        // Now fetch profile data for all tenant IDs
        const tenantIds = [...new Set(tenantsData.map(pt => pt.tenant_id))];
        console.log('👥 Unique tenant IDs to fetch profiles for:', tenantIds);

        // Use RPC function with manual type assertion to avoid TypeScript issues
        const { data: profilesData, error: profilesError } = await supabase
          .rpc('get_tenant_profiles_for_contractor' as any, {
            contractor_id: profile.id,
            tenant_ids: tenantIds
          });

        let tenantProfiles = profilesData || [];

        if (profilesError) {
          console.error('❌ Error fetching tenant profiles via RPC:', profilesError);
          // Fallback to direct query if RPC fails
          const { data: directProfiles, error: directError } = await supabase
            .from('profiles')
            .select('id, full_name, email, phone, created_at, role')
            .in('id', tenantIds);

          if (directError) {
            console.error('❌ Error fetching profiles directly:', directError);
            tenantProfiles = [];
          } else {
            tenantProfiles = directProfiles || [];
          }
        }

        console.log('👤 Found tenant profiles:', tenantProfiles?.length || 0);
        console.log('👤 Tenant profiles data:', tenantProfiles);

        // Build a map for faster and more robust matching
        type ProfileType = { id: string; full_name: string; email: string; phone?: string; created_at: string; };
        const tenantProfileMap = new Map(
          (tenantProfiles || []).map(tp => [String((tp as ProfileType).id), tp as ProfileType])
        );
        // Debug: print the mapping
        console.log('🔗 tenantProfileMap:', Array.from(tenantProfileMap.entries()).map(([id, tp]) => ({ id, full_name: (tp as ProfileType).full_name })));

        const result: TenantWithProjectData[] = tenantsData.map(pt => {
          const tenant = tenantProfileMap.get(String(pt.tenant_id)) as ProfileType | undefined;
          return {
            id: pt.id,
            tenant_id: pt.tenant_id,
            project_id: pt.project_id,
            unit_number: pt.unit_number,
            joined_at: pt.joined_at,
            tenant: tenant ? {
              id: tenant.id,
              full_name: tenant.full_name,
              email: tenant.email,
              phone: tenant.phone,
              created_at: tenant.created_at
            } : null,
            project: pt.projects ? {
              id: pt.projects.id,
              name: pt.projects.name,
              address: pt.projects.address,
              contractor_id: pt.projects.contractor_id
            } : null
          };
        });

        console.log('✅ Final combined tenant data:', result.length, 'entries');
        console.log('✅ Complete result:', result);
        
        // Debug specific entries
        const rannanCityProject = result.find(r => r.project?.name?.includes('רנן'));
        const davirTenant = result.find(r => r.tenant?.full_name?.includes('דביר'));
        
        console.log('🏢 רנן סיטי project found:', rannanCityProject);
        console.log('👤 דביר רצון tenant found:', davirTenant);
        
        return result;
      } catch (error) {
        console.error('❌ Error in contractor tenant data fetch:', error);
        throw error;
      }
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

      try {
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
      } catch (error) {
        console.error('Error fetching contractor stats:', error);
        return { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 };
      }
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  return {
    tenants,
    stats: stats || { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 },
    isLoading: tenantsLoading || statsLoading,
    error: tenantsError,
    refetch
  };
};
