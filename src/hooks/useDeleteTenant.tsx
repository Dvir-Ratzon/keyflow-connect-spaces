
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
      console.log(`🗑️ Starting tenant deletion process for tenant: ${tenantId} in project: ${projectId}`);
      
      // Add detailed validation before calling the function
      if (!tenantId || !projectId) {
        const errorMsg = `Missing required parameters: tenantId=${tenantId}, projectId=${projectId}`;
        console.error('❌', errorMsg);
        throw new Error(errorMsg);
      }

      // Call the database function to delete tenant and get list of tenant IDs to delete from Auth
      console.log('🔄 Calling delete_tenant_from_project RPC function...');
      const { data: result, error: dbError } = await supabase
        .rpc('delete_tenant_from_project' as any, {
          tenant_id_param: tenantId,
          project_id_param: projectId
        });

      if (dbError) {
        console.error('❌ Database deletion failed:', dbError);
        throw new Error(`שגיאה במחיקת הדייר מהמסד נתונים: ${dbError.message}`);
      }

      console.log('✅ Database deletion completed, RPC result:', result);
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
            }
          } else if (Array.isArray(result)) {
            // Handle case where result is directly an array
            tenantIds = result;
          }
        }
      } catch (parseError) {
        console.error('❌ Error parsing RPC result:', parseError);
      }

      if (tenantIds.length === 0) {
        console.warn('⚠️ No tenant IDs returned from database deletion - tenant may not have been found');
        console.warn('⚠️ This could mean the tenant was not found or the function returned unexpected format');
        console.warn('⚠️ Original tenantId:', tenantId, 'projectId:', projectId);
      }

      console.log(`📋 Found ${tenantIds.length} tenants to delete from Auth:`, tenantIds);

      // Delete from Supabase Auth using Edge Function
      if (tenantIds.length > 0) {
        console.log('🔄 Starting Auth deletion...');
        
        try {
          const tenantIdToDelete = tenantIds[0]; // Since we're deleting a single tenant
          console.log(`🗑️ Calling delete-user Edge Function for tenant: ${tenantIdToDelete}`);
          
          const { data: deleteResult, error: authError } = await supabase.functions.invoke('delete-user', {
            body: { userId: tenantIdToDelete }
          });

          if (authError) {
            console.error('❌ Auth deletion failed:', authError);
            throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${authError.message}`);
          }

          console.log('✅ Successfully deleted tenant from Auth:', deleteResult);
        } catch (error) {
          console.error('❌ Exception during Auth deletion:', error);
          throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      } else {
        console.warn('⚠️ Skipping Auth deletion because no tenant IDs were found');
        console.warn('⚠️ This could indicate the tenant was not properly removed from the database');
      }

      console.log('✅ Tenant deletion completed successfully');
    },
    onSuccess: () => {
      toast({
        title: "הצלחה",
        description: "הדייר נמחק בהצלחה מהמערכת",
      });
      
      // Invalidate and refetch tenant data
      queryClient.invalidateQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
    },
    onError: (error: Error) => {
      console.error('❌ Tenant deletion failed:', error);
      toast({
        title: "שגיאה במחיקת דייר",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};
