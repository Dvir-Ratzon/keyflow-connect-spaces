
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ProjectWithStats {
  id: string;
  name: string;
  address: string;
  description: string | null;
  status: string;
  start_date: string | null;
  created_at: string;
  tenants_count: number;
  total_requests: number;
  handled_requests: number;
}

export const useContractorProjectsWithStats = (contractorId?: string) => {
  return useQuery({
    queryKey: ['contractor-projects-with-stats', contractorId],
    queryFn: async () => {
      if (!contractorId) {
        console.log('No contractorId provided for projects with stats');
        return [];
      }

      console.log('Fetching contractor projects with stats for:', contractorId);

      try {
        const { data, error } = await supabase.rpc('get_project_stats', {
          contractor_uuid: contractorId
        });

        if (error) {
          console.error('Error fetching projects with stats:', error);
          throw error;
        }

        const projects: ProjectWithStats[] = data?.map((item: any) => ({
          id: item.project_id,
          name: item.project_name,
          address: item.project_address,
          description: item.project_description,
          status: item.project_status,
          start_date: item.start_date,
          created_at: item.created_at,
          tenants_count: Number(item.tenants_count),
          total_requests: Number(item.total_requests),
          handled_requests: Number(item.handled_requests)
        })) || [];

        console.log('Successfully fetched contractor projects with stats:', projects.length);
        return projects;
      } catch (error) {
        console.error('Contractor projects with stats fetch error:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error) => {
      console.log('Retrying contractor projects with stats fetch, attempt:', failureCount + 1);
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: string) => {
      console.log('Deleting project:', projectId);
      
      const { error } = await supabase.rpc('delete_project_cascade', {
        project_id_param: projectId
      });

      if (error) {
        console.error('Error deleting project:', error);
        throw error;
      }

      console.log('Project deleted successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      toast.success('הפרויקט נמחק בהצלחה');
    },
    onError: (error: any) => {
      console.error('Delete project error:', error);
      toast.error('שגיאה במחיקת הפרויקט');
    }
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<ProjectWithStats> }) => {
      console.log('Updating project:', id, updates);
      
      const { error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id);

      if (error) {
        console.error('Error updating project:', error);
        throw error;
      }

      console.log('Project updated successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      toast.success('הפרויקט עודכן בהצלחה');
    },
    onError: (error: any) => {
      console.error('Update project error:', error);
      toast.error('שגיאה בעדכון הפרויקט');
    }
  });
};
