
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
      console.log('📋 Starting manual project deletion process for projectId:', projectId);
      
      // Get all tenants for this project first
      const { data: projectTenants, error: tenantsError } = await supabase
        .from('project_tenants')
        .select('tenant_id')
        .eq('project_id', projectId);

      if (tenantsError) {
        console.error('❌ Error fetching project tenants:', tenantsError);
        throw new Error(`שגיאה בטעינת רשימת הדיירים: ${tenantsError.message}`);
      }

      const tenantIds = projectTenants?.map(pt => pt.tenant_id) || [];
      console.log(`📋 Found ${tenantIds.length} tenants to delete:`, tenantIds);

      // Delete announcements
      const { error: announcementsError } = await supabase
        .from('announcements')
        .delete()
        .eq('project_id', projectId);

      if (announcementsError) {
        console.error('❌ Error deleting announcements:', announcementsError);
        throw new Error(`שגיאה במחיקת הודעות: ${announcementsError.message}`);
      }

      console.log('✅ Announcements deleted successfully');
      
      // Delete service requests
      const { error: serviceRequestsError } = await supabase
        .from('service_requests')
        .delete()
        .eq('project_id', projectId);

      if (serviceRequestsError) {
        console.error('❌ Error deleting service requests:', serviceRequestsError);
        throw new Error(`שגיאה במחיקת פניות שירות: ${serviceRequestsError.message}`);
      }

      console.log('✅ Service requests deleted successfully');
      
      // Delete project tenants
      const { error: projectTenantsError } = await supabase
        .from('project_tenants')
        .delete()
        .eq('project_id', projectId);

      if (projectTenantsError) {
        console.error('❌ Error deleting project tenants:', projectTenantsError);
        throw new Error(`שגיאה במחיקת דיירי הפרויקט: ${projectTenantsError.message}`);
      }

      console.log('✅ Project tenants deleted successfully');
      
      // Delete project codes
      const { error: projectCodesError } = await supabase
        .from('project_codes')
        .delete()
        .eq('project_id', projectId);

      if (projectCodesError) {
        console.error('❌ Error deleting project codes:', projectCodesError);
        throw new Error(`שגיאה במחיקת קודי הפרויקט: ${projectCodesError.message}`);
      }

      console.log('✅ Project codes deleted successfully');
      
      // Delete the project itself
      const { error: projectError } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (projectError) {
        console.error('❌ Error deleting project:', projectError);
        throw new Error(`שגיאה במחיקת הפרויקט: ${projectError.message}`);
      }

      console.log('✅ Project deleted successfully');

      // Delete each tenant from Supabase Auth
      if (tenantIds.length > 0) {
        console.log('🔄 Starting Auth deletions...');
        
        const authDeletionPromises = tenantIds.map(async (tenantId: string) => {
          console.log(`🗑️ Deleting tenant ${tenantId} from Auth...`);
          
          try {
            // Delete tenant profile first
            const { error: profileError } = await supabase
              .from('profiles')
              .delete()
              .eq('id', tenantId);

            if (profileError) {
              console.error(`❌ Error deleting profile for tenant ${tenantId}:`, profileError);
            } else {
              console.log(`✅ Profile deleted for tenant ${tenantId}`);
            }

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
