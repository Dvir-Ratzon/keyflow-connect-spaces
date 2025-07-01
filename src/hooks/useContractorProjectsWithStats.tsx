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
  active_code?: string;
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
        // Fetch projects with their active codes
        const { data: projects, error: projectsError } = await supabase
          .from('projects')
          .select(`
            id,
            name,
            address,
            description,
            status,
            start_date,
            created_at,
            project_codes!inner(
              code,
              is_active
            )
          `)
          .eq('contractor_id', contractorId)
          .eq('project_codes.is_active', true)
          .order('created_at', { ascending: false });

        if (projectsError) {
          console.error('Error fetching projects:', projectsError);
          throw projectsError;
        }

        // For each project, get tenant count and service request stats
        const projectsWithStats = await Promise.all(
          (projects || []).map(async (project) => {
            // Get tenant count
            const { count: tenantsCount } = await supabase
              .from('project_tenants')
              .select('*', { count: 'exact', head: true })
              .eq('project_id', project.id);

            // Get service request stats
            const { data: serviceRequests } = await supabase
              .from('service_requests')
              .select('status')
              .eq('project_id', project.id);

            const totalRequests = serviceRequests?.length || 0;
            const handledRequests = serviceRequests?.filter(
              req => req.status === 'completed' || req.status === 'cancelled'
            ).length || 0;

            // Extract the active code
            const activeCode = project.project_codes?.[0]?.code || null;

            return {
              id: project.id,
              name: project.name,
              address: project.address,
              description: project.description,
              status: project.status,
              start_date: project.start_date,
              created_at: project.created_at,
              tenants_count: tenantsCount || 0,
              total_requests: totalRequests,
              handled_requests: handledRequests,
              active_code: activeCode
            };
          })
        );

        console.log('Successfully fetched contractor projects with stats:', projectsWithStats.length);
        return projectsWithStats as ProjectWithStats[];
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
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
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
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      console.log('Updating project:', id, updates);
      
      // Filter out non-database fields and ensure proper types
      const dbUpdates = {
        name: updates.name,
        address: updates.address,
        description: updates.description,
        status: updates.status as 'planning' | 'active' | 'completed' | 'paused',
        start_date: updates.start_date
      };
      
      const { error } = await supabase
        .from('projects')
        .update(dbUpdates)
        .eq('id', id);

      if (error) {
        console.error('Error updating project:', error);
        throw error;
      }

      console.log('Project updated successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
      toast.success('הפרויקט עודכן בהצלחה');
    },
    onError: (error: any) => {
      console.error('Update project error:', error);
      toast.error('שגיאה בעדכון הפרויקט');
    }
  });
};
