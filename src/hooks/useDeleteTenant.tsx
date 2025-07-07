
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useDeleteTenant = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, projectId }: { tenantId: string; projectId: string }) => {
      console.log(`🗑️ Starting tenant deletion process for tenant: ${tenantId} in project: ${projectId}`);
      
      // Use the new delete_tenant_from_project function that handles both DB and profile deletion
      const { data, error: dbError } = await supabase.rpc('delete_tenant_from_project', {
        tenant_id_param: tenantId,
        project_id_param: projectId
      });

      if (dbError) {
        console.error('❌ Database deletion failed:', dbError);
        throw new Error(`שגיאה במחיקת הדייר מהמסד נתונים: ${dbError.message}`);
      }

      console.log('✅ Database deletion completed, now deleting from Auth...');

      // Delete from Supabase Auth using Edge Function
      const { error: authError } = await supabase.functions.invoke('delete-user', {
        body: { userId: tenantId }
      });

      if (authError) {
        console.error('❌ Auth deletion failed:', authError);
        throw new Error(`שגיאה במחיקת המשתמש מהמערכת: ${authError.message}`);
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
