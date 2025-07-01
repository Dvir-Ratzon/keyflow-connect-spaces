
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
      
      console.log('🔍 Fetching all tenants for contractor:', profile.id);
      
      try {
        // First, get contractor's projects
        const { data: contractorProjects, error: projectsError } = await supabase
          .from('projects')
          .select('id, name, address, contractor_id')
          .eq('contractor_id', profile.id);

        if (projectsError) {
          console.error('❌ Error fetching contractor projects:', projectsError);
          throw projectsError;
        }

        if (!contractorProjects || contractorProjects.length === 0) {
          console.log('⚠️ No projects found for contractor:', profile.id);
          return [];
        }

        console.log('📋 Found contractor projects:', contractorProjects.length);

        const projectIds = contractorProjects.map(p => p.id);

        // Then get all project_tenants for these projects
        const { data: projectTenants, error: ptError } = await supabase
          .from('project_tenants')
          .select('id, tenant_id, project_id, unit_number, joined_at')
          .in('project_id', projectIds);

        if (ptError) {
          console.error('❌ Error fetching project_tenants:', ptError);
          throw ptError;
        }

        if (!projectTenants || projectTenants.length === 0) {
          console.log('⚠️ No project_tenants found for contractor projects');
          return [];
        }

        console.log('👥 Found project_tenants:', projectTenants.length);

        // Get all tenant profiles - Remove role filter to find ALL users linked to projects
        const tenantIds = projectTenants.map(pt => pt.tenant_id);
        const { data: tenantProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at')
          .in('id', tenantIds);

        if (profilesError) {
          console.error('❌ Error fetching tenant profiles:', profilesError);
          throw profilesError;
        }

        console.log('👤 Found tenant profiles:', tenantProfiles?.length || 0);
        console.log('👤 Tenant profiles data:', tenantProfiles);

        // If no profiles found, check if users exist in auth
        if (!tenantProfiles || tenantProfiles.length === 0) {
          console.log('🔍 No profiles found, checking tenant IDs:', tenantIds);
          
          // Try to get ANY profile data for these IDs
          const { data: anyProfiles, error: anyError } = await supabase
            .from('profiles')
            .select('id, full_name, email, phone, created_at, role')
            .in('id', tenantIds);
            
          console.log('🔍 Any profiles found:', anyProfiles?.length || 0, anyProfiles);
          
          if (anyError) {
            console.error('❌ Error fetching any profiles:', anyError);
          }
        }

        // Combine all data
        const result: TenantWithProjectData[] = [];
        
        for (const pt of projectTenants) {
          const tenant = tenantProfiles?.find(tp => tp.id === pt.tenant_id);
          const project = contractorProjects.find(cp => cp.id === pt.project_id);
          
          if (project) {
            result.push({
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
              project: {
                id: project.id,
                name: project.name,
                address: project.address,
                contractor_id: project.contractor_id
              }
            });
          } else {
            console.warn('⚠️ Skipping tenant - no project found:', {
              tenant_id: pt.tenant_id,
              project_id: pt.project_id
            });
          }
        }

        console.log('✅ Final tenant data:', result.length, 'entries (including incomplete)');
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
    error: tenantsError
  };
};
