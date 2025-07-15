
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { tenantLogger } from '@/utils/logger';

// Type for the delete tenant function response
interface DeleteTenantResponse {
  tenant_id: string;
  project_id: string;
  tenant_name: string;
  deleted_counts: {
    chat_files: number;
    chat_messages: number;
    chats: number;
    service_request_files: number;
    service_request_responses: number;
    service_requests: number;
    announcement_files: number;
    announcements: number;
    tenant_documents: number;
    notifications: number;
    activity_logs: number;
  };
  timestamp: string;
}

export const useDeleteTenant = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, projectId }: { tenantId: string; projectId: string }) => {
      tenantLogger.info('Starting comprehensive tenant deletion', { tenantId, projectId });
      
      // Detailed validation with extensive logging
      if (!tenantId || !projectId) {
        const errorMsg = `Missing required parameters: tenantId=${tenantId}, projectId=${projectId}`;
        tenantLogger.error(errorMsg);
        throw new Error(errorMsg);
      }

      // Validate UUIDs format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(tenantId)) {
        tenantLogger.error('Invalid tenantId format', { tenantId });
        throw new Error(`Invalid tenant ID format: ${tenantId}`);
      }
      if (!uuidRegex.test(projectId)) {
        tenantLogger.error('Invalid projectId format', { projectId });
        throw new Error(`Invalid project ID format: ${projectId}`);
      }

      tenantLogger.debug('Parameter validation passed');
      tenantLogger.debug('Calling comprehensive tenant deletion function', {
        tenant_id: tenantId,
        project_id: projectId
      });

      // Call the comprehensive deletion function
      const { data: deletionResult, error: deletionError } = await supabase
        .rpc('delete_tenant_cascade', {
          tenant_id_param: tenantId,
          project_id_param: projectId
        });

      if (deletionError) {
        tenantLogger.error('Database deletion failed', deletionError);
        throw new Error(`שגיאה במחיקת נתוני הדייר: ${deletionError.message}`);
      }

      tenantLogger.info('Database deletion completed successfully', { result: deletionResult });

      // Now delete from Supabase Auth using Edge Function
      tenantLogger.debug('Starting Auth deletion process');
      
      try {
        tenantLogger.debug('Calling delete-user Edge Function', { tenantId });
        
        const { data: authDeleteResult, error: authError } = await supabase.functions.invoke('delete-user', {
          body: { userId: tenantId }
        });

        if (authError) {
          tenantLogger.error('Auth deletion failed', authError, {
            message: authError.message,
            status: authError.status
          });
          throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${authError.message}`);
        }

        tenantLogger.info('Successfully deleted tenant from Auth', { result: authDeleteResult });
        tenantLogger.info('Comprehensive tenant deletion process completed successfully');
        
        return {
          success: true,
          deletedTenantId: tenantId,
          deletionSummary: deletionResult as unknown as DeleteTenantResponse
        };
      } catch (error) {
        tenantLogger.error('Exception during Auth deletion', error, {
          name: error instanceof Error ? error.name : 'Unknown',
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : 'No stack trace'
        });
        throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
    onSuccess: (data) => {
      tenantLogger.info('Comprehensive tenant deletion completed successfully', { data });
      
      const summary = data.deletionSummary;
      const totalDeleted = Object.values(summary.deleted_counts).reduce((sum, count) => sum + count, 0);
      
      // Show detailed success message
      toast({
        title: "מחיקת דייר הושלמה בהצלחה",
        description: `הדייר ${summary.tenant_name} נמחק לצמיתות מהמערכת יחד עם ${totalDeleted} פריטי מידע קשורים`,
        duration: 5000,
      });
      
      // Invalidate and refetch all tenant-related queries immediately
      queryClient.invalidateQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-tenant-data'] });
      
      // Force immediate refetch to update UI
      queryClient.refetchQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.refetchQueries({ queryKey: ['contractor-tenant-data'] });
    },
    onError: (error: Error) => {
      tenantLogger.error('Comprehensive tenant deletion failed', error, {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      
      toast({
        title: "שגיאה במחיקת דייר",
        description: error.message || "אירעה שגיאה בלתי צפויה במחיקת הדייר",
        variant: "destructive",
        duration: 6000,
      });
    },
  });
};
