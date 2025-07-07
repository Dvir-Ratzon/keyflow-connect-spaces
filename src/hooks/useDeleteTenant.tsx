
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
      console.log('📋 Calling SQL query to delete tenant from project with params:', {
        tenant_id: tenantId,
        project_id: projectId
      });

      // Since the RPC function doesn't exist in types yet, we'll use a direct query approach
      // First, let's check if the tenant exists and get authorization
      const { data: authCheck, error: authError } = await supabase
        .from('project_tenants')
        .select(`
          id,
          tenant_id,
          project_id,
          projects!inner(contractor_id)
        `)
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId)
        .single();

      if (authError || !authCheck) {
        console.error('❌ Tenant not found or unauthorized:', authError);
        throw new Error('הדייר לא נמצא במערכת או שאין הרשאה למחיקה');
      }

      console.log('✅ Authorization check passed, tenant found:', authCheck);

      // Delete service requests for this tenant in this project
      const { error: srError } = await supabase
        .from('service_requests')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      if (srError) {
        console.error('❌ Error deleting service requests:', srError);
        throw new Error(`שגיאה במחיקת פניות השירות: ${srError.message}`);
      }

      console.log('✅ Service requests deleted successfully');

      // Delete announcements targeted to this tenant
      const { error: announcementError } = await supabase
        .from('announcements')
        .delete()
        .eq('target_tenant_id', tenantId)
        .eq('project_id', projectId);

      if (announcementError) {
        console.error('❌ Error deleting announcements:', announcementError);
        throw new Error(`שגיאה במחיקת ההודעות: ${announcementError.message}`);
      }

      console.log('✅ Announcements deleted successfully');

      // Delete from project_tenants table
      const { error: ptError } = await supabase
        .from('project_tenants')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      if (ptError) {
        console.error('❌ Error deleting from project_tenants:', ptError);
        throw new Error(`שגיאה במחיקת הדייר מהפרויקט: ${ptError.message}`);
      }

      console.log('✅ Tenant removed from project successfully');

      // Delete the tenant profile
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', tenantId);

      if (profileError) {
        console.error('❌ Error deleting tenant profile:', profileError);
        throw new Error(`שגיאה במחיקת פרופיל הדייר: ${profileError.message}`);
      }

      console.log('✅ Tenant profile deleted successfully');

      // Now delete from Supabase Auth using Edge Function
      console.log('🔄 Starting Auth deletion process...');
      
      try {
        console.log(`🗑️ Calling delete-user Edge Function for tenant: ${tenantId}`);
        
        const { data: deleteResult, error: authError } = await supabase.functions.invoke('delete-user', {
          body: { userId: tenantId }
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
        
        return { success: true, deletedTenantId: tenantId };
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
    onSuccess: (data) => {
      console.log('🎉 Tenant deletion mutation completed successfully', data);
      
      // Show success message
      toast({
        title: "הצלחה",
        description: "הדייר נמחק בהצלחה מהמערכת",
        duration: 4000,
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
      console.error('❌ Tenant deletion mutation failed:', error);
      console.error('❌ Final error details:', {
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
