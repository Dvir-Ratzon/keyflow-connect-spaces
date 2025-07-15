
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useContractorProjects } from './useContractorProjects';
import { apiLogger } from '@/utils/logger';

export const useOptimizedServiceRequests = (contractorId?: string, selectedProject: string = 'all') => {
  // Get service requests with files only (removed profiles join)
  const { data: serviceRequests = [], isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: ["service-requests-with-files", contractorId],
    queryFn: async () => {
      if (!contractorId) return [];

      apiLogger.info('Fetching service requests for contractor', { contractorId });

      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          service_request_files (
            id,
            file_name,
            file_url,
            file_type,
            file_size
          ),
          project:projects!service_requests_project_id_fkey (
            id,
            name
          )
        `)
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });

      if (error) {
        apiLogger.error('Error fetching service requests', error);
        throw error;
      }
      
      apiLogger.info('Service requests fetched', { count: data?.length || 0 });
      return data || [];
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Extract unique tenant IDs from service requests
  const tenantIds = useMemo(() => {
    const ids = serviceRequests
      .map(sr => sr.tenant_id)
      .filter(id => id && id.trim() !== '');
    return [...new Set(ids)];
  }, [serviceRequests]);

  // Get tenant profiles separately using the contractor's access
  const { data: tenantProfiles = [], isLoading: profilesLoading, refetch: refetchProfiles } = useQuery({
    queryKey: ['tenant-profiles', contractorId, tenantIds],
    queryFn: async () => {
      if (!contractorId || tenantIds.length === 0) return [];

      apiLogger.info('Fetching tenant profiles for tenant IDs', { tenantIds });

      try {
        // Use the security definer function to get tenant profiles
        const { data, error } = await supabase
          .rpc('get_tenant_profiles_for_contractor', {
            contractor_id_param: contractorId,
            tenant_ids: tenantIds
          });

        if (error) {
          apiLogger.error('Error fetching tenant profiles', error);
          throw error;
        }

        apiLogger.info('Tenant profiles fetched', { count: data?.length || 0 });
        return data || [];
      } catch (error) {
        apiLogger.error('Failed to fetch tenant profiles', error);
        // Fallback: try direct query (might be blocked by RLS)
        const { data, error: directError } = await supabase
          .from('profiles')
          .select('id, full_name, email, phone, created_at, role, apartment_number')
          .in('id', tenantIds);

        if (directError) {
          apiLogger.error('Direct query also failed', directError);
          return [];
        }

        return data || [];
      }
    },
    enabled: !!contractorId && tenantIds.length > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Get projects
  const { data: projects = [], isLoading: projectsLoading, refetch: refetchProjects } = useContractorProjects(contractorId);
  
  // Get project_tenants for apartment info
  const { data: projectTenants = [], refetch: refetchProjectTenants } = useQuery({
    queryKey: ['project-tenants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_tenants')
        .select('tenant_id, project_id, unit_number');
      
      if (error) {
        apiLogger.error('Error fetching project tenants', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Combined refetch function
  const refetch = async () => {
    await Promise.all([
      refetchRequests(),
      refetchProfiles(),
      refetchProjects(),
      refetchProjectTenants()
    ]);
  };

  // Memoized function to get unit number for a tenant in a specific project
  const getUnitNumber = useMemo(() => {
    return (tenantId: string, projectId: string) => {
      const projectTenant = projectTenants.find(
        pt => pt.tenant_id === tenantId && pt.project_id === projectId
      );
      return projectTenant?.unit_number || 'לא צוין';
    };
  }, [projectTenants]);

  // Improved tenant name lookup using separate profiles query
  const getTenantName = useMemo(() => {
    return (tenantId: string) => {
      apiLogger.debug('Getting tenant name for ID', { 
        tenantId, 
        availableProfiles: tenantProfiles.length, 
        profilesLoading 
      });

      // If profiles are still loading, show loading state
      if (profilesLoading) {
        return 'טוען...';
      }

      // Find the profile for this tenant
      const profile = tenantProfiles.find(p => p.id === tenantId);
      
      if (profile) {
        apiLogger.debug('Found profile for tenant', { name: profile.full_name || profile.email });
        if (profile.full_name && profile.full_name.trim()) {
          return profile.full_name.trim();
        }
        if (profile.email && profile.email.trim()) {
          return profile.email.split('@')[0];
        }
      }
      
      apiLogger.debug('No profile found for tenant ID', { tenantId });
      return 'דייר לא ידוע';
    };
  }, [tenantProfiles, profilesLoading]);

  // Memoized filtered requests
  const filteredRequests = useMemo(() => {
    if (selectedProject === 'all') {
      return serviceRequests;
    }
    return serviceRequests.filter(request => request.project_id === selectedProject);
  }, [serviceRequests, selectedProject]);

  // Memoized statistics with high priority count
  const stats = useMemo(() => {
    const pending = filteredRequests.filter(r => r.status === 'pending').length;
    const in_progress = filteredRequests.filter(r => r.status === 'in_progress').length;
    const completed = filteredRequests.filter(r => r.status === 'completed').length;
    const high_priority = filteredRequests.filter(r => r.priority === 'high' || r.priority === 'urgent').length;
    
    return { pending, in_progress, completed, high_priority };
  }, [filteredRequests]);

  // Updated loading state to include profiles loading
  const isLoading = requestsLoading || projectsLoading || profilesLoading;

  return {
    serviceRequests: filteredRequests,
    projects,
    getTenantName,
    getUnitNumber,
    stats,
    isLoading,
    refetch,
    profilesLoading
  };
};
