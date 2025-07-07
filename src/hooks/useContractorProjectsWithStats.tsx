import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Project {
  id: string;
  created_at?: string;
  name: string;
  address: string;
  start_date?: string;
  end_date?: string;
  contractor_id: string;
  status: string;
  active_code?: string;
}

export interface ProjectStats {
  total_requests: number;
  pending_requests: number;
  completed_requests: number;
  tenants_count: number;
}

export type ProjectWithStats = Project & ProjectStats;

export const useContractorProjects = (contractorId?: string) => {
  return useQuery({
    queryKey: ['contractor-projects', contractorId],
    queryFn: async (): Promise<Project[]> => {
      if (!contractorId) return [];

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!contractorId,
  });
};

export const useContractorProjectsWithStats = (contractorId?: string) => {
  return useQuery({
    queryKey: ['contractor-projects-with-stats', contractorId],
    queryFn: async (): Promise<ProjectWithStats[]> => {
      if (!contractorId) return [];

      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          total_requests: service_requests(count),
          pending_requests: service_requests(count, where: { status: "pending" }),
          completed_requests: service_requests(count, where: { status: "completed" }),
          tenants_count: project_tenants(count)
        `)
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects with stats:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!contractorId,
  });
};

export const useDeleteProject = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: string) => {
      console.log(`🗑️ Starting project deletion process for project: ${projectId}`);
      
      // Call the updated stored procedure that returns tenant IDs
      const { data: result, error: dbError } = await supabase.rpc('delete_project_cascade', {
        project_id_param: projectId
      });

      if (dbError) {
        console.error('❌ Database deletion failed:', dbError);
        throw new Error(`שגיאה במחיקת הפרויקט: ${dbError.message}`);
      }

      console.log('✅ Database deletion completed');
      
      // Extract tenant IDs from the result
      const tenantIds = result?.[0]?.deleted_tenant_ids || [];
      console.log(`📋 Found ${tenantIds.length} tenants to delete from Auth`);

      // Delete each tenant from Supabase Auth
      if (tenantIds.length > 0) {
        console.log('🔄 Starting Auth deletions...');
        
        const authDeletionPromises = tenantIds.map(async (tenantId: string) => {
          console.log(`🗑️ Deleting tenant ${tenantId} from Auth...`);
          
          const { error: authError } = await supabase.functions.invoke('delete-user', {
            body: { userId: tenantId }
          });

          if (authError) {
            console.error(`❌ Failed to delete tenant ${tenantId} from Auth:`, authError);
            // Don't throw here - we want to continue with other deletions
            return { tenantId, success: false, error: authError.message };
          }
          
          console.log(`✅ Successfully deleted tenant ${tenantId} from Auth`);
          return { tenantId, success: true };
        });

        const authResults = await Promise.allSettled(authDeletionPromises);
        
        // Count successful vs failed deletions
        let successCount = 0;
        let failureCount = 0;
        
        authResults.forEach((result, index) => {
          if (result.status === 'fulfilled' && result.value.success) {
            successCount++;
          } else {
            failureCount++;
            console.error(`❌ Auth deletion failed for tenant ${tenantIds[index]}`);
          }
        });

        console.log(`📊 Auth deletion results: ${successCount} successful, ${failureCount} failed`);
        
        if (failureCount > 0) {
          console.warn(`⚠️ Some tenant accounts may still exist in Auth`);
        }
      }

      console.log('✅ Project deletion process completed');
    },
    onSuccess: () => {
      toast({
        title: "הצלחה",
        description: "הפרויקט וכל הדיירים הקשורים אליו נמחקו בהצלחה",
      });
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-stats'] });
    },
    onError: (error: Error) => {
      console.error('❌ Project deletion failed:', error);
      toast({
        title: "שגיאה במחיקת פרויקט",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

export const useUpdateProject = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: Project) => {
      const { data, error } = await supabase
        .from('projects')
        .update(project)
        .eq('id', project.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating project:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      toast({
        title: "הצלחה",
        description: "הפרויקט עודכן בהצלחה",
      });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
    },
    onError: (error: any) => {
      toast({
        title: "שגיאה",
        description: "אירעה שגיאה בעדכון הפרויקט",
        variant: "destructive",
      });
    },
  });
};

export const useCreateProject = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: Omit<Project, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('projects')
        .insert(project)
        .select()
        .single();

      if (error) {
        console.error('Error creating project:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      toast({
        title: "הצלחה",
        description: "הפרויקט נוצר בהצלחה",
      });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
    },
    onError: (error: any) => {
      toast({
        title: "שגיאה",
        description: "אירעה שגיאה ביצירת הפרויקט",
        variant: "destructive",
      });
    },
  });
};
