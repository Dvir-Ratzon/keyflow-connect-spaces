
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useDeleteTenant = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, projectId }: { tenantId: string; projectId: string }) => {
      console.log(`🗑️ Starting tenant deletion process for tenant: ${tenantId}`);
      
      // First delete from database using raw SQL since the RPC is not in types yet
      const { error: dbError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', tenantId);

      if (dbError) {
        console.error('❌ Database deletion failed:', dbError);
        throw new Error(`שגיאה במחיקת הדייר מהמסד נתונים: ${dbError.message}`);
      }

      // Also delete from project_tenants
      await supabase
        .from('project_tenants')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      // Delete service requests
      await supabase
        .from('service_requests')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      // Delete announcements targeted to this tenant
      await supabase
        .from('announcements')
        .delete()
        .eq('target_tenant_id', tenantId)
        .eq('project_id', projectId);

      console.log('✅ Database deletion completed, now deleting from Auth...');

      // Then delete from Supabase Auth using Edge Function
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
