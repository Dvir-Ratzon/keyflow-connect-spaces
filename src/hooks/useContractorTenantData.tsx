
import { useAuth } from '@/hooks/useAuth';
import { useContractorTenants } from './contractor/useContractorTenants';
import { useContractorStats } from './useContractorStats';
import { useContractorProjects } from './useContractorProjects';
import { contractorLogger } from '@/utils/logger';

export const useContractorTenantData = () => {
  const { profile, user } = useAuth();
  
  const isContractor = profile?.role === 'contractor';
  const contractorId = user?.id;

  contractorLogger.debug('useContractorTenantData called', {
    contractorId,
    isContractor,
    userRole: profile?.role
  });

  // First get contractor's projects
  const { data: projects = [] } = useContractorProjects(contractorId);

  // Get all tenants associated with contractor's projects
  const { 
    data: tenants = [], 
    isLoading: tenantsLoading, 
    error: tenantsError, 
    refetch 
  } = useContractorTenants(contractorId, isContractor);

  contractorLogger.debug('Tenant data from hook', {
    tenantsCount: tenants.length,
    tenantsWithProfiles: tenants.filter(t => t.tenant?.full_name).length,
    tenantsWithoutProfiles: tenants.filter(t => !t.tenant?.full_name).length,
    sampleTenant: tenants[0]
  });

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
