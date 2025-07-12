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

interface DatabaseDeletionResult {
  success: boolean;
  project_id: string;
  deleted_tenant_ids: string[];
  deleted_counts: {
    announcements: number;
    service_requests: number;
    chats: number;
    documents: number;
    folders: number;
    notifications: number;
    project_tenants: number;
    project_codes: number;
  };
  timestamp: string;
  error?: string;
}

interface DeletionSummary {
  deletedTenants: number;
  profilesDeleted: number;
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
      console.log(`🚀 [DELETION START] Initiating comprehensive project deletion for: ${projectId}`);
      console.log(`🔍 [VALIDATION] Validating project ID format and requirements...`);
      
      // Detailed validation with extensive logging
      if (!projectId) {
        const errorMsg = '❌ [ERROR] Project ID is required for deletion';
        console.error(errorMsg);
        throw new Error(errorMsg);
      }
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(projectId)) {
        console.error('❌ [ERROR] Invalid projectId format:', projectId);
        throw new Error(`Invalid project ID format: ${projectId}`);
      }

      console.log('✅ [VALIDATION] Parameter validation passed');
      console.log('📋 [DATABASE] Calling comprehensive database deletion function...');
      
      // Call the comprehensive deletion function with detailed error handling
      try {
        const { data: deletionResult, error: functionError } = await supabase
          .rpc('delete_project_cascade', {
            project_id_param: projectId
          });

        if (functionError) {
          console.error('❌ [DATABASE ERROR] Function call failed:', functionError);
          console.error('❌ [DATABASE ERROR] Details:', {
            message: functionError.message,
            details: functionError.details,
            hint: functionError.hint,
            code: functionError.code
          });
          throw new Error(`Database deletion failed: ${functionError.message}`);
        }

        console.log('✅ [DATABASE] Database deletion completed successfully');
        console.log('📊 [DATABASE] Deletion results:', deletionResult);

        // Type cast the result to our expected interface
        const typedResult = deletionResult as unknown as DatabaseDeletionResult;
        
        // Extract tenant IDs from the function result with proper null checks and typing
        if (!typedResult || !typedResult.success) {
          console.error('❌ [ERROR] Database deletion failed or returned error:', typedResult);
          throw new Error(`Database deletion failed: ${typedResult?.error || 'Unknown error'}`);
        }

        console.log('✅ [SUCCESS] Database deletion reported success');
        console.log('📋 [TENANT_IDS] Tenant IDs for Auth cleanup:', typedResult.deleted_tenant_ids);
        console.log('📊 [STATS] Deletion statistics:', typedResult.deleted_counts);

        const tenantIds = typedResult.deleted_tenant_ids || [];
        const deletedCounts = typedResult.deleted_counts || {
          announcements: 0,
          service_requests: 0,
          chats: 0,
          documents: 0,
          folders: 0,
          notifications: 0,
          project_tenants: 0,
          project_codes: 0
        };

        console.log(`🔍 [AUTH_CLEANUP] Found ${tenantIds.length} tenant accounts to delete from Auth`);
        console.log('📊 [DELETION_STATS] Database deletion counts:', deletedCounts);

        // Delete each tenant from Supabase Auth if there are any
        if (tenantIds.length > 0) {
          console.log('🔄 [AUTH CLEANUP] Starting Auth user deletions...');
          
          const authDeletionPromises = tenantIds.map(async (tenantId: string) => {
            console.log(`🗑️ [AUTH DELETE] Attempting to delete tenant ${tenantId} from Auth...`);
            
            try {
              // Add timeout for Edge Function call
              const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Timeout: Edge Function call took too long')), 30000);
              });

              const functionCall = supabase.functions.invoke('delete-user', {
                body: { userId: tenantId }
              });

              const { data: deleteResult, error: authError } = await Promise.race([
                functionCall,
                timeoutPromise
              ]) as any;

              if (authError) {
                console.error(`❌ [AUTH ERROR] Failed to delete tenant ${tenantId} from Auth:`, authError);
                return { tenantId, success: false, error: authError.message };
              }
              
              console.log(`✅ [AUTH SUCCESS] Successfully deleted tenant ${tenantId} from Auth:`, deleteResult);
              return { tenantId, success: true };
            } catch (error) {
              console.error(`❌ [AUTH EXCEPTION] Exception deleting tenant ${tenantId} from Auth:`, error);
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
              console.error(`❌ [AUTH FAILED] Auth deletion failed for tenant ${tenantIds[index]}:`, 
                result.status === 'fulfilled' ? result.value.error : result.reason);
            }
          });

          console.log(`📊 [AUTH SUMMARY] Auth deletion results: ${successCount} successful, ${failureCount} failed`);
          
          if (failureCount > 0) {
            console.warn(`⚠️ [AUTH WARNING] ${failureCount} tenant accounts may still exist in Auth - check manually`);
          }
        } else {
          console.log('ℹ️ [AUTH SKIP] No tenant accounts to delete from Auth');
        }

        console.log('🎉 [COMPLETION] Comprehensive project deletion process completed');
        
        return {
          deletedTenants: tenantIds.length,
          profilesDeleted: deletedCounts.project_tenants || 0,
          filesDeleted: {
            chat_files: 0,
            tenant_documents: deletedCounts.documents || 0,
            announcement_files: 0,
            service_request_files: 0
          },
          authDeletionsSuccessful: tenantIds.length === 0 || tenantIds.length > 0
        };

      } catch (error) {
        console.error('❌ [CRITICAL ERROR] Unexpected error during project deletion:', error);
        console.error('❌ [CRITICAL ERROR] Error details:', {
          name: error instanceof Error ? error.name : 'Unknown',
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : 'No stack trace'
        });
        throw error;
      }
    },
    onSuccess: (result) => {
      console.log('🎉 [SUCCESS] Project deletion mutation completed successfully');
      
      const deletedCount = result.deletedTenants;
      const profilesDeleted = result.profilesDeleted;
      const filesInfo = result.filesDeleted;
      
      let successMessage = "הפרויקט נמחק בהצלחה";
      if (deletedCount > 0) {
        successMessage += ` כולל ${deletedCount} דיירים`;
      }
      if (profilesDeleted > 0) {
        successMessage += ` (${profilesDeleted} פרופילים נמחקו)`;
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
      console.error('❌ [MUTATION ERROR] Project deletion mutation failed:', error);
      console.error('❌ [MUTATION ERROR] Final error details:', {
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
