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
  status: 'planning' | 'active' | 'completed' | 'paused';
  description?: string;
}

export interface ProjectStats {
  total_requests: number;
  pending_requests: number;
  completed_requests: number;
  tenants_count: number;
}

export type ProjectWithStats = Project & ProjectStats & {
  active_code?: string;
};

// Type for the delete function response
interface DeleteProjectResponse {
  deleted_tenant_ids: string[];
}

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

      // Get basic projects with active project codes
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select(`
          *,
          project_codes!inner(code)
        `)
        .eq('contractor_id', contractorId)
        .eq('project_codes.is_active', true)
        .order('created_at', { ascending: false });

      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        throw projectsError;
      }

      if (!projects || projects.length === 0) {
        return [];
      }

      // Get stats for each project
      const projectsWithStats = await Promise.all(
        projects.map(async (project) => {
          const [serviceRequests, tenants] = await Promise.all([
            supabase
              .from('service_requests')
              .select('status')
              .eq('project_id', project.id),
            supabase
              .from('project_tenants')
              .select('id')
              .eq('project_id', project.id)
          ]);

          const totalRequests = serviceRequests.data?.length || 0;
          const pendingRequests = serviceRequests.data?.filter(r => r.status === 'pending').length || 0;
          const completedRequests = serviceRequests.data?.filter(r => r.status === 'completed').length || 0;
          const tenantsCount = tenants.data?.length || 0;

          return {
            ...project,
            active_code: project.project_codes?.[0]?.code || null,
            total_requests: totalRequests,
            pending_requests: pendingRequests,
            completed_requests: completedRequests,
            tenants_count: tenantsCount
          } as ProjectWithStats;
        })
      );

      return projectsWithStats;
    },
    enabled: !!contractorId,
  });
};

export const useDeleteProject = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: string) => {
      console.log(`🚀 Starting project deletion process for project: ${projectId}`);
      
      // Detailed validation with extensive logging
      if (!projectId) {
        const errorMsg = '❌ Project ID is required for deletion';
        console.error(errorMsg);
        throw new Error(errorMsg);
      }
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(projectId)) {
        console.error('❌ Invalid projectId format:', projectId);
        throw new Error(`Invalid project ID format: ${projectId}`);
      }

      console.log('✅ Parameter validation passed');
      console.log('📋 Calling delete_project_cascade RPC function with projectId:', projectId);
      
      // Call the updated stored procedure that now returns JSON
      const { data: result, error: dbError } = await supabase.rpc('delete_project_cascade', {
        project_id_param: projectId
      });

      if (dbError) {
        console.error('❌ Database deletion failed with error:', dbError);
        console.error('❌ Error details:', {
          message: dbError.message,
          code: dbError.code,
          details: dbError.details,
          hint: dbError.hint
        });
        throw new Error(`שגיאה במחיקת הפרויקט: ${dbError.message}`);
      }

      console.log('✅ Database deletion completed successfully');
      console.log('📋 RPC function returned:', result);
      console.log('🔍 Result type:', typeof result);
      console.log('🔍 Result structure:', JSON.stringify(result, null, 2));
      
      // Parse the JSON result from the updated function
      let tenantIds: string[] = [];
      try {
        if (result && typeof result === 'object') {
          // Handle different possible response formats
          if ('deleted_tenant_ids' in result) {
            const deleteResult = result as DeleteProjectResponse;
            if (deleteResult.deleted_tenant_ids && Array.isArray(deleteResult.deleted_tenant_ids)) {
              tenantIds = deleteResult.deleted_tenant_ids;
              console.log('✅ Successfully parsed deleted_tenant_ids:', tenantIds);
            } else {
              console.warn('⚠️ deleted_tenant_ids is not an array:', deleteResult.deleted_tenant_ids);
            }
          } else if (Array.isArray(result)) {
            // Handle case where result is directly an array
            tenantIds = result;
            console.log('✅ Result is directly an array:', tenantIds);
          } else {
            console.warn('⚠️ Unexpected result format:', result);
          }
        } else {
          console.warn('⚠️ Result is not an object:', result);
        }
      } catch (parseError) {
        console.error('❌ Error parsing RPC result:', parseError);
        console.error('❌ Original result:', result);
      }
      
      console.log(`📋 Found ${tenantIds.length} tenants to delete from Auth:`, tenantIds);

      // Delete each tenant from Supabase Auth
      if (tenantIds.length > 0) {
        console.log('🔄 Starting Auth deletions...');
        
        const authDeletionPromises = tenantIds.map(async (tenantId: string) => {
          console.log(`🗑️ Deleting tenant ${tenantId} from Auth...`);
          
          try {
            const { data: deleteResult, error: authError } = await supabase.functions.invoke('delete-user', {
              body: { userId: tenantId }
            });

            if (authError) {
              console.error(`❌ Failed to delete tenant ${tenantId} from Auth:`, authError);
              return { tenantId, success: false, error: authError.message };
            }
            
            console.log(`✅ Successfully deleted tenant ${tenantId} from Auth:`, deleteResult);
            return { tenantId, success: true };
          } catch (error) {
            console.error(`❌ Exception deleting tenant ${tenantId} from Auth:`, error);
            return { tenantId, success: false, error: error instanceof Error ? error.message : 'Unknown error' };
          }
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
            console.error(`❌ Auth deletion failed for tenant ${tenantIds[index]}:`, 
              result.status === 'fulfilled' ? result.value.error : result.reason);
          }
        });

        console.log(`📊 Auth deletion results: ${successCount} successful, ${failureCount} failed`);
        
        if (failureCount > 0) {
          console.warn(`⚠️ ${failureCount} tenant accounts may still exist in Auth - check manually`);
        }
      } else {
        console.warn('⚠️ No tenants found to delete from Auth');
        console.warn('⚠️ This could mean the project had no tenants or the function returned unexpected format');
      }

      console.log('🎉 Project deletion process completed');
    },
    onSuccess: () => {
      console.log('🎉 Project deletion mutation completed successfully');
      toast({
        title: "הצלחה",
        description: "הפרויקט וכל הדיירים הקשורים אליו נמחקו בהצלחה",
      });
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-stats'] });
    },
    onError: (error: Error) => {
      console.error('❌ Project deletion mutation failed:', error);
      console.error('❌ Final error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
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
    mutationFn: async (projectData: Partial<Project> & { id: string }) => {
      const { data, error } = await supabase
        .from('projects')
        .update({
          name: projectData.name,
          address: projectData.address,
          status: projectData.status,
          start_date: projectData.start_date,
          end_date: projectData.end_date
        })
        .eq('id', projectData.id)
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
        .insert({
          name: project.name,
          address: project.address,
          contractor_id: project.contractor_id,
          status: project.status,
          start_date: project.start_date,
          end_date: project.end_date
        })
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
