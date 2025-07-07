
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useDeleteTenant = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, projectId }: { tenantId: string; projectId: string }) => {
      console.log(`🗑️ Starting tenant deletion process for tenant: ${tenantId} in project: ${projectId}`);
      
      // First, let's manually delete the tenant from the database tables
      // since the function might not be recognized in TypeScript yet
      
      // Delete service requests for this tenant in this project
      const { error: serviceRequestsError } = await supabase
        .from('service_requests')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      if (serviceRequestsError) {
        console.error('❌ Failed to delete service requests:', serviceRequestsError);
        throw new Error(`שגיאה במחיקת פניות השירות: ${serviceRequestsError.message}`);
      }

      // Delete announcements targeted to this tenant
      const { error: announcementsError } = await supabase
        .from('announcements')
        .delete()
        .eq('target_tenant_id', tenantId)
        .eq('project_id', projectId);

      if (announcementsError) {
        console.error('❌ Failed to delete announcements:', announcementsError);
        throw new Error(`שגיאה במחיקת ההודעות: ${announcementsError.message}`);
      }

      // Remove tenant from project
      const { error: projectTenantsError } = await supabase
        .from('project_tenants')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      if (projectTenantsError) {
        console.error('❌ Failed to remove tenant from project:', projectTenantsError);
        throw new Error(`שגיאה בהסרת הדייר מהפרויקט: ${projectTenantsError.message}`);
      }

      // Delete the tenant profile
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', tenantId);

      if (profileError) {
        console.error('❌ Failed to delete tenant profile:', profileError);
        throw new Error(`שגיאה במחיקת פרופיל הדייר: ${profileError.message}`);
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
