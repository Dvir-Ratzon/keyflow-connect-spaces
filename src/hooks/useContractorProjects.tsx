
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { contractorLogger } from '@/utils/logger';

export const useContractorProjects = (userId?: string) => {
  return useQuery({
    queryKey: ['contractor-projects', userId],
    queryFn: async () => {
      if (!userId) {
        contractorLogger.warn('No userId provided for projects fetch');
        return [];
      }

      contractorLogger.info('Fetching contractor projects', { contractorId: userId });

      try {
        const { data, error } = await supabase
          .from('projects')
          .select(`
            id,
            name,
            address
          `)
          .eq('contractor_id', userId);

        if (error) {
          contractorLogger.error('Error fetching projects', error, { contractorId: userId });
          throw error;
        }

        contractorLogger.info('Successfully fetched contractor projects', { 
          contractorId: userId, 
          projectCount: data?.length || 0 
        });
        return data || [];
      } catch (error) {
        contractorLogger.error('Contractor projects fetch error', error, { contractorId: userId });
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 15 * 60 * 1000, // 15 minutes - projects don't change often
    gcTime: 30 * 60 * 1000, // 30 minutes
    retry: (failureCount, error) => {
      contractorLogger.info('Retrying contractor projects fetch', { attempt: failureCount + 1 });
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
