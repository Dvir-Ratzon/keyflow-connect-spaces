
import { useAuth } from '@/hooks/useAuth';
import { useContractorTenants } from './contractor/useContractorTenants';
import { useContractorStats } from './useContractorStats';
import { useContractorProjects } from './useContractorProjects';

export const useContractorTenantData = () => {
  const { profile, user } = useAuth();
  
  const isContractor = profile?.role === 'contractor';
  const contractorId = user?.id;

  // First get contractor's projects
  const { data: projects = [] } = useContractorProjects(contractorId);

  // Get all tenants associated with contractor's projects - fix the parameters
  const { 
    data: tenants = [], 
    isLoading: tenantsLoading, 
    error: tenantsError, 
    refetch 
  } = useContractorTenants(contractorId, isContractor);

  // Get contractor statistics with projects data
  const { 
    data: stats, 
    isLoading: statsLoading 
  } = useContractorStats(contractorId, 'all', projects);

  return {
    tenants,
    stats: stats || { 
      activeTenantsCount: 0, 
      completedRequestsCount: 0, 
      pendingRequestsCount: 0, 
      highPriorityRequestsCount: 0 
    },
    isLoading: tenantsLoading || statsLoading,
    error: tenantsError,
    refetch
  };
};

// Re-export types for backward compatibility
export type { TenantWithProjectData, ContractorStats } from './contractor/types';
