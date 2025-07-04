
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useContractorProjects } from './useContractorProjects';

export const useOptimizedServiceRequests = (contractorId?: string, selectedProject: string = 'all') => {
  // Get service requests with files only (no tenant join)
  const { data: serviceRequests = [], isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: ["service-requests-with-files", contractorId],
    queryFn: async () => {
      if (!contractorId) return [];

      console.log('Fetching service requests for contractor:', contractorId);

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
        console.error('Error fetching service requests:', error);
        throw error;
      }

      console.log('Service requests fetched:', data?.length || 0);
      return data || [];
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Get all unique tenant IDs from service requests
  const tenantIds = useMemo(() => {
    const ids = [...new Set(serviceRequests.map(req => req.tenant_id).filter(Boolean))];
    console.log('Extracted tenant IDs:', ids);
    return ids;
  }, [serviceRequests]);

  // Fetch tenant profiles separately
  const { data: tenantProfiles = [], isLoading: profilesLoading, refetch: refetchProfiles } = useQuery({
    queryKey: ['tenant-profiles', tenantIds],
    queryFn: async () => {
      if (tenantIds.length === 0) return [];

      console.log('Fetching tenant profiles for IDs:', tenantIds);

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', tenantIds);

      if (error) {
        console.error('Error fetching tenant profiles:', error);
        throw error;
      }

      console.log('Tenant profiles fetched:', data?.length || 0, data);
      return data || [];
    },
    enabled: tenantIds.length > 0,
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
        console.error('Error fetching project tenants:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Combined refetch function
  const refetch = async () => {
    console.log('Refetching all service request data...');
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

  // Enhanced tenant name lookup - FIXED dependency array and loading state
  const getTenantName = useMemo(() => {
    return (tenantId: string) => {
      console.log('Getting tenant name for ID:', tenantId);
      console.log('Available tenant profiles:', tenantProfiles);
      console.log('Profiles loading:', profilesLoading);
      
      if (!tenantId) {
        console.log('No tenant ID provided');
        return 'דייר לא ידוע';
      }
      
      // If profiles are still loading, show loading indicator
      if (profilesLoading && tenantIds.includes(tenantId)) {
        console.log('Profiles still loading for tenant:', tenantId);
        return 'טוען...';
      }
      
      // Find the tenant profile by ID
      const tenantProfile = tenantProfiles.find(profile => profile.id === tenantId);
      
      console.log('Found tenant profile:', tenantProfile);
      
      if (tenantProfile) {
        // Check if full_name exists and is not empty
        if (tenantProfile.full_name && tenantProfile.full_name.trim()) {
          console.log('Using full_name:', tenantProfile.full_name);
          return tenantProfile.full_name.trim();
        }
        
        // Fall back to email if full_name is empty
        if (tenantProfile.email && tenantProfile.email.trim()) {
          const emailName = tenantProfile.email.split('@')[0];
          console.log('Using email name:', emailName);
          return emailName;
        }
      }
      
      console.log('No tenant profile found, returning default');
      return 'דייר לא ידוע';
    };
  }, [tenantProfiles, profilesLoading, tenantIds]); // FIXED: Added profilesLoading and tenantIds to deps

  // Memoized filtered requests
  const filteredRequests = useMemo(() => {
    if (selectedProject === 'all') {
      return serviceRequests;
    }
    return serviceRequests.filter(request => request.project_id === selectedProject);
  }, [serviceRequests, selectedProject]);

  // Memoized statistics
  const stats = useMemo(() => {
    const total = filteredRequests.length;
    const pending = filteredRequests.filter(r => r.status === 'pending').length;
    const in_progress = filteredRequests.filter(r => r.status === 'in_progress').length;
    const completed = filteredRequests.filter(r => r.status === 'completed').length;
    
    return { total, pending, in_progress, completed };
  }, [filteredRequests]);

  // FIXED: Include both requests and profiles loading states
  const isLoading = requestsLoading || projectsLoading || (tenantIds.length > 0 && profilesLoading);

  return {
    serviceRequests: filteredRequests,
    projects,
    getTenantName,
    getUnitNumber,
    stats,
    isLoading,
    refetch,
    profilesLoading // Added this so components can check if profiles are still loading
  };
};
