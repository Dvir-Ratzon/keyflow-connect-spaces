
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Type for the delete tenant function response
interface DeleteTenantResponse {
  deleted_tenant_ids: string[];
}

export const useDeleteTenant = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, projectId }: { tenantId: string; projectId: string }) => {
      console.log(`🚀 Starting tenant deletion process for tenant: ${tenantId} in project: ${projectId}`);
      
      // Detailed validation with extensive logging
      if (!tenantId || !projectId) {
        const errorMsg = `❌ Missing required parameters: tenantId=${tenantId}, projectId=${projectId}`;
        console.error(errorMsg);
        throw new Error(errorMsg);
      }

      // Validate UUIDs format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(tenantId)) {
        console.error('❌ Invalid tenantId format:', tenantId);
        throw new Error(`Invalid tenant ID format: ${tenantId}`);
      }
      if (!uuidRegex.test(projectId)) {
        console.error('❌ Invalid projectId format:', projectId);
        throw new Error(`Invalid project ID format: ${projectId}`);
      }

      console.log('✅ Parameter validation passed');
      console.log('📋 Calling delete_tenant_from_project RPC function with params:', {
        tenant_id_param: tenantId,
        project_id_param: projectId
      });

      // Call the database function to delete tenant and get list of tenant IDs to delete from Auth
      const { data: result, error: dbError } = await supabase
        .rpc('delete_tenant_from_project', {
          tenant_id_param: tenantId,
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
        throw new Error(`שגיאה במחיקת הדייר מהמסד נתונים: ${dbError.message}`);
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
            const deleteResult = result as DeleteTenantResponse;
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

      if (tenantIds.length === 0) {
        console.warn('⚠️ No tenant IDs returned from database deletion');
        console.warn('⚠️ This indicates the tenant was not found or the function failed');
        console.warn('⚠️ Parameters used:', { tenantId, projectId });
        throw new Error('הדייר לא נמצא במערכת או שאין הרשאה למחיקה');
      }

      console.log(`📋 Found ${tenantIds.length} tenants to delete from Auth:`, tenantIds);

      // Delete from Supabase Auth using Edge Function
      console.log('🔄 Starting Auth deletion process...');
      
      try {
        const tenantIdToDelete = tenantIds[0]; // Since we're deleting a single tenant
        console.log(`🗑️ Calling delete-user Edge Function for tenant: ${tenantIdToDelete}`);
        
        const { data: deleteResult, error: authError } = await supabase.functions.invoke('delete-user', {
          body: { userId: tenantIdToDelete }
        });

        if (authError) {
          console.error('❌ Auth deletion failed with error:', authError);
          console.error('❌ Auth error details:', {
            message: authError.message,
            status: authError.status
          });
          throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${authError.message}`);
        }

        console.log('✅ Successfully deleted tenant from Auth:', deleteResult);
        console.log('🎉 Tenant deletion process completed successfully');
      } catch (error) {
        console.error('❌ Exception during Auth deletion:', error);
        console.error('❌ Exception details:', {
          name: error instanceof Error ? error.name : 'Unknown',
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : 'No stack trace'
        });
        throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
    onSuccess: () => {
      console.log('🎉 Tenant deletion mutation completed successfully');
      toast({
        title: "הצלחה",
        description: "הדייר נמחק בהצלחה מהמערכת",
      });
      
      // Invalidate and refetch tenant data
      queryClient.invalidateQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
    },
    onError: (error: Error) => {
      console.error('❌ Tenant deletion mutation failed:', error);
      console.error('❌ Final error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      toast({
        title: "שגיאה במחיקת דייר",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};
