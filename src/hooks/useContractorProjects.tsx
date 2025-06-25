
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useContractorProjects = (userId?: string) => {
  return useQuery({
    queryKey: ['contractor-projects', userId],
    queryFn: async () => {
      if (!userId) {
        console.log('No userId provided for projects');
        return [];
      }

      console.log('Fetching contractor projects for:', userId);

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
          console.error('Error fetching projects:', error);
          throw error;
        }

        console.log('Successfully fetched contractor projects:', data?.length || 0);
        return data || [];
      } catch (error) {
        console.error('Contractor projects fetch error:', error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error) => {
      console.log('Retrying contractor projects fetch, attempt:', failureCount + 1);
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
