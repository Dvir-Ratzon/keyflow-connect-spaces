
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useContractorProjects } from './useContractorProjects';

export const useOptimizedServiceRequests = (contractorId?: string, selectedProject: string = 'all') => {
  // Get service requests with files and tenant profiles
  const { data: serviceRequests = [], isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: ["service-requests-with-files-and-tenants", contractorId],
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
          tenant:profiles!service_requests_tenant_id_fkey (
            id,
            full_name,
            email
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

      console.log('Raw service requests data:', data);
      
      // Log the first request to see the structure
      if (data && data.length > 0) {
        console.log('First service request structure:', data[0]);
        console.log('Tenant data in first request:', data[0].tenant);
      }

      return data || [];
    },
    enabled: !!contractorId,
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

  // Fixed tenant name lookup - now correctly uses the joined data
  const getTenantName = useMemo(() => {
    return (tenantId: string) => {
      console.log('Getting tenant name for ID:', tenantId);
      
      // Find the service request that contains this tenant's info
      const serviceRequest = serviceRequests.find(sr => sr.tenant_id === tenantId);
      
      console.log('Found service request for tenant:', serviceRequest);
      
      if (serviceRequest?.tenant) {
        console.log('Tenant data found:', serviceRequest.tenant);
        
        // Check if full_name exists and is not empty
        if (serviceRequest.tenant.full_name && serviceRequest.tenant.full_name.trim()) {
          console.log('Using full_name:', serviceRequest.tenant.full_name);
          return serviceRequest.tenant.full_name.trim();
        }
        
        // Fall back to email if full_name is empty
        if (serviceRequest.tenant.email && serviceRequest.tenant.email.trim()) {
          const emailName = serviceRequest.tenant.email.split('@')[0];
          console.log('Using email name:', emailName);
          return emailName;
        }
      }
      
      console.log('No tenant data found, returning default');
      return 'דייר לא ידוע';
    };
  }, [serviceRequests]);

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

  return {
    serviceRequests: filteredRequests,
    projects,
    getTenantName,
    getUnitNumber,
    stats,
    isLoading: requestsLoading || projectsLoading,
    refetch
  };
};
