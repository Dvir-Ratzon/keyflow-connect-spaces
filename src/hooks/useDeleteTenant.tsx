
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
      
      // Use RPC call with proper type handling
      const { data: result, error: dbError } = await supabase.rpc('delete_tenant_from_project' as any, {
        tenant_id_param: tenantId,
        project_id_param: projectId
      });

      if (dbError) {
        console.error('❌ Database deletion failed:', dbError);
        throw new Error(`שגיאה במחיקת הדייר מהמסד נתונים: ${dbError.message}`);
      }

      console.log('✅ Database deletion completed, RPC result:', result);

      // Handle the JSON result from the updated function with proper type assertion
      let tenantIds: string[] = [];
      if (result && typeof result === 'object') {
        const deleteResult = result as DeleteTenantResponse;
        if (deleteResult.deleted_tenant_ids && Array.isArray(deleteResult.deleted_tenant_ids)) {
          tenantIds = deleteResult.deleted_tenant_ids;
        }
      }

      if (tenantIds.length === 0) {
        console.warn('⚠️ No tenant IDs returned from database deletion - tenant may not have been found');
      }

      console.log(`📋 Found ${tenantIds.length} tenants to delete from Auth:`, tenantIds);

      // Delete from Supabase Auth using Edge Function
      if (tenantIds.length > 0) {
        console.log('🔄 Starting Auth deletion...');
        
        try {
          const { error: authError } = await supabase.functions.invoke('delete-user', {
            body: { userId: tenantIds[0] } // Since we're deleting a single tenant
          });

          if (authError) {
            console.error('❌ Auth deletion failed:', authError);
            throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${authError.message}`);
          }

          console.log('✅ Successfully deleted tenant from Auth');
        } catch (error) {
          console.error('❌ Exception during Auth deletion:', error);
          throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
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
