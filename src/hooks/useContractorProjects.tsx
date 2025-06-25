
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useContractorProjects = (userId?: string) => {
  return useQuery({
    queryKey: ['contractor-projects', userId],
    queryFn: async () => {
      if (!userId) return [];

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

      return data || [];
    },
    enabled: !!userId
  });
};
