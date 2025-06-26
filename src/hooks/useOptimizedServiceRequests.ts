
import { useMemo } from 'react';
import { useServiceRequests } from './useServiceRequests';
import { useContractorProjects } from './useContractorProjects';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useOptimizedServiceRequests = (contractorId?: string, selectedProject: string = 'all') => {
  // Get service requests with category information
  const { data: serviceRequests = [], isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: ["service-requests", contractorId],
    queryFn: async () => {
      if (!contractorId) return [];

      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          service_categories!category_id (
            id,
            name,
            icon,
            color
          )
        `)
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching service requests:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
  
  // Get projects
  const { data: projects = [], isLoading: projectsLoading, refetch: refetchProjects } = useContractorProjects(contractorId);
  
  // Get tenant profiles with proper names
  const { data: tenantProfiles = [], refetch: refetchTenants } = useQuery({
    queryKey: ['tenant-profiles-with-details'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'tenant');
      
      if (error) {
        console.error('Error fetching tenant profiles:', error);
        throw error;
      }
      return data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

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
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Combined refetch function
  const refetch = async () => {
    await Promise.all([
      refetchRequests(),
      refetchProjects(),
      refetchTenants(),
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

  // Memoized tenant name lookup with better fallback
  const getTenantName = useMemo(() => {
    const tenantMap = new Map();
    
    tenantProfiles.forEach(tenant => {
      // Prefer full_name, fallback to email username, then to unknown
      const displayName = tenant.full_name?.trim() || 
                         tenant.email?.split('@')[0] || 
                         'דייר לא ידוע';
      tenantMap.set(tenant.id, displayName);
    });
    
    return (tenantId: string) => {
      const name = tenantMap.get(tenantId);
      if (name && name !== 'דייר לא ידוע') {
        return name;
      }
      
      // Try to find tenant in project_tenants and get more info
      const projectTenant = projectTenants.find(pt => pt.tenant_id === tenantId);
      if (projectTenant && projectTenant.unit_number) {
        return tenantMap.get(tenantId) || `דייר דירה ${projectTenant.unit_number}`;
      }
      
      return tenantMap.get(tenantId) || 'דייר לא ידוע';
    };
  }, [tenantProfiles, projectTenants]);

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
