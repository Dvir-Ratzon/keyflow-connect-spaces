
import { useAuth } from '@/hooks/useAuth';
import { useContractorTenants } from './contractor/useContractorTenants';
import { useContractorStats } from './contractor/useContractorStats';

export const useContractorTenantData = () => {
  const { profile } = useAuth();
  
  const isContractor = profile?.role === 'contractor';
  const contractorId = profile?.id;

  // Get all tenants associated with contractor's projects
  const { 
    data: tenants = [], 
    isLoading: tenantsLoading, 
    error: tenantsError, 
    refetch 
  } = useContractorTenants(contractorId, isContractor);

  // Get contractor statistics
  const { 
    data: stats, 
    isLoading: statsLoading 
  } = useContractorStats(contractorId, isContractor);

  return {
    tenants,
    stats: stats || { totalTenants: 0, totalProjects: 0, totalServiceRequests: 0, totalDocuments: 0 },
    isLoading: tenantsLoading || statsLoading,
    error: tenantsError,
    refetch
  };
};

// Re-export types for backward compatibility
export type { TenantWithProjectData, ContractorStats } from './contractor/types';
