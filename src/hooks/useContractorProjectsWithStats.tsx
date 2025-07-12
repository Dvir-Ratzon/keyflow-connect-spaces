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

interface DeletionResult {
  deleted_tenant_ids: string[];
  files_deleted: {
    chat_files: number;
    tenant_documents: number;
    announcement_files: number;
    service_request_files: number;
  };
}

interface DeletionSummary {
  deletedTenants: number;
  filesDeleted: {
    chat_files?: number;
    tenant_documents?: number;
    announcement_files?: number;
    service_request_files?: number;
  };
  authDeletionsSuccessful: boolean;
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
    mutationFn: async (projectId: string): Promise<DeletionSummary> => {
      console.log(`🚀 Starting comprehensive project deletion for project: ${projectId}`);
      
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
      console.log('📋 Using comprehensive database function for deletion');
      
      // Use the updated comprehensive deletion function
      const { data: deletionResult, error: functionError } = await supabase
        .rpc('delete_project_cascade', {
          project_id_param: projectId
        });

      if (functionError) {
        console.error('❌ Database function error:', functionError);
        throw new Error(`שגיאה במחיקת הפרויקט: ${functionError.message}`);
      }

      console.log('✅ Database deletion completed successfully');
      console.log('📊 Deletion results:', deletionResult);

      // Extract tenant IDs from the function result with proper null checks and typing
      if (!deletionResult) {
        console.log('ℹ️ No deletion result returned from database function');
        return {
          deletedTenants: 0,
          filesDeleted: {},
          authDeletionsSuccessful: false
        };
      }

      const typedResult = deletionResult as DeletionResult;
      const tenantIds = typedResult.deleted_tenant_ids || [];
      const filesDeleted = typedResult.files_deleted || {};

      console.log(`📋 Found ${tenantIds.length} tenant accounts to delete from Auth`);
      console.log('🗂️ Files deleted from database:', filesDeleted);

      // Delete each tenant from Supabase Auth if there are any
      if (tenantIds.length > 0) {
        console.log('🔄 Starting Auth user deletions...');
        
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
        console.log('ℹ️ No tenant accounts to delete from Auth');
      }

      console.log('🎉 Comprehensive project deletion process completed');
      
      return {
        deletedTenants: tenantIds.length,
        filesDeleted,
        authDeletionsSuccessful: tenantIds.length > 0 ? true : false
      };
    },
    onSuccess: (result) => {
      console.log('🎉 Project deletion mutation completed successfully');
      
      const deletedCount = result.deletedTenants;
      const filesInfo = result.filesDeleted;
      
      let successMessage = "הפרויקט נמחק בהצלחה";
      if (deletedCount > 0) {
        successMessage += ` כולל ${deletedCount} דיירים`;
      }
      
      // Add files information to toast if significant
      const totalFiles = (filesInfo.chat_files || 0) + (filesInfo.tenant_documents || 0) + 
                        (filesInfo.announcement_files || 0) + (filesInfo.service_request_files || 0);
      
      if (totalFiles > 0) {
        successMessage += ` ו-${totalFiles} קבצים`;
      }
      
      toast({
        title: "מחיקה מוצלחת",
        description: successMessage,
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
    onSuccess: (data) => {
      toast({
        title: "הצלחה",
        description: "הפרויקט עודכן בהצלחה",
      });
      // Invalidate both query keys to ensure all related data is refreshed
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects', data.contractor_id] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats', data.contractor_id] });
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
    onSuccess: (data) => {
      toast({
        title: "הצלחה",
        description: "הפרויקט נוצר בהצלחה",
      });
      // Invalidate both query keys to ensure all related data is refreshed
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects', data.contractor_id] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats', data.contractor_id] });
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
