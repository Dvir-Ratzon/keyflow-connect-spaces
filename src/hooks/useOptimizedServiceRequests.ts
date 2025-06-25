
import { useMemo } from 'react';
import { useServiceRequests } from './useServiceRequests';
import { useContractorProjects } from './useContractorProjects';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useOptimizedServiceRequests = (contractorId?: string, selectedProject: string = 'all') => {
  // Get service requests
  const { data: serviceRequests = [], isLoading: requestsLoading } = useServiceRequests(contractorId);
  
  // Get projects
  const { data: projects = [], isLoading: projectsLoading } = useContractorProjects(contractorId);
  
  // Get tenant profiles with optimization
  const { data: tenantProfiles = [] } = useQuery({
    queryKey: ['tenant-profiles-optimized'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('role', 'tenant');
      
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Memoized tenant name lookup
  const getTenantName = useMemo(() => {
    const tenantMap = new Map(tenantProfiles.map(tenant => [tenant.id, tenant.full_name]));
    return (tenantId: string) => tenantMap.get(tenantId) || 'דייר לא ידוע';
  }, [tenantProfiles]);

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
    stats,
    isLoading: requestsLoading || projectsLoading
  };
};
