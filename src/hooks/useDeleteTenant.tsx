
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useDeleteTenant = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, projectId }: { tenantId: string; projectId: string }) => {
      console.log(`🚀 Starting comprehensive tenant deletion process for tenant: ${tenantId} in project: ${projectId}`);
      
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

      // Step 1: Get service request IDs for this tenant in this project
      console.log('🗑️ Step 1: Getting service request IDs...');
      const { data: serviceRequestIds, error: srIdsError } = await supabase
        .from('service_requests')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('project_id', projectId);

      if (srIdsError) {
        console.error('❌ Error getting service request IDs:', srIdsError);
        throw new Error(`שגיאה בקבלת רשימת פניות השירות: ${srIdsError.message}`);
      }

      const requestIds = serviceRequestIds?.map(sr => sr.id) || [];
      console.log('📋 Found service request IDs:', requestIds);

      // Step 2: Get response IDs for deletion
      if (requestIds.length > 0) {
        console.log('🗑️ Step 2: Getting response IDs...');
        const { data: responseIds, error: responseIdsError } = await supabase
          .from('service_request_responses')
          .select('id')
          .in('service_request_id', requestIds);

        if (responseIdsError) {
          console.error('❌ Error getting response IDs:', responseIdsError);
        } else {
          const respIds = responseIds?.map(r => r.id) || [];
          console.log('📋 Found response IDs:', respIds);

          // Step 3: Delete service request response files
          if (respIds.length > 0) {
            console.log('🗑️ Step 3: Deleting service request response files...');
            const { error: responseFilesError } = await supabase
              .from('service_request_response_files')
              .delete()
              .in('response_id', respIds);

            if (responseFilesError) {
              console.error('❌ Error deleting service request response files:', responseFilesError);
            } else {
              console.log('✅ Service request response files deleted successfully');
            }
          }

          // Step 4: Delete service request responses
          console.log('🗑️ Step 4: Deleting service request responses...');
          const { error: responsesError } = await supabase
            .from('service_request_responses')
            .delete()
            .in('service_request_id', requestIds);

          if (responsesError) {
            console.error('❌ Error deleting service request responses:', responsesError);
          } else {
            console.log('✅ Service request responses deleted successfully');
          }
        }

        // Step 5: Delete service request files
        console.log('🗑️ Step 5: Deleting service request files...');
        const { error: requestFilesError } = await supabase
          .from('service_request_files')
          .delete()
          .in('service_request_id', requestIds);

        if (requestFilesError) {
          console.error('❌ Error deleting service request files:', requestFilesError);
        } else {
          console.log('✅ Service request files deleted successfully');
        }

        // Step 6: Delete service requests for this tenant in this project
        console.log('🗑️ Step 6: Deleting service requests...');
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
      }

      // Step 7: Delete announcements targeted to this tenant
      console.log('🗑️ Step 7: Deleting targeted announcements...');
      const { error: announcementError } = await supabase
        .from('announcements')
        .delete()
        .eq('target_tenant_id', tenantId)
        .eq('project_id', projectId);

      if (announcementError) {
        console.error('❌ Error deleting announcements:', announcementError);
        throw new Error(`שגיאה במחיקת ההודעות: ${announcementError.message}`);
      }

      console.log('✅ Targeted announcements deleted successfully');

      // Step 8: Delete notifications for this tenant
      console.log('🗑️ Step 8: Deleting notifications...');
      const { error: notificationsError } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', tenantId);

      if (notificationsError) {
        console.error('❌ Error deleting notifications:', notificationsError);
      } else {
        console.log('✅ Notifications deleted successfully');
      }

      // Step 9: Delete from project_tenants table
      console.log('🗑️ Step 9: Removing tenant from project...');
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

      // Step 10: Delete the tenant profile
      console.log('🗑️ Step 10: Deleting tenant profile...');
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', tenantId);

      if (profileError) {
        console.error('❌ Error deleting tenant profile:', profileError);
        throw new Error(`שגיאה במחיקת פרופיל הדייר: ${profileError.message}`);
      }

      console.log('✅ Tenant profile deleted successfully');

      // Step 11: Delete from Supabase Auth using Edge Function
      console.log('🔄 Step 11: Starting Auth deletion process...');
      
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
        console.log('🎉 Complete tenant deletion process completed successfully');
        
        return {
          success: true,
          deletedTenantId: tenantId,
          message: 'הדייר נמחק בהצלחה מכל המערכות'
        };
        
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
      console.log('🎉 Tenant deletion mutation completed successfully:', data);
      toast({
        title: "הצלחה!",
        description: "הדייר נמחק בהצלחה מהמערכת לצמיתות",
        className: "bg-green-50 border-green-200 text-green-800",
      });
      
      // Invalidate and refetch all relevant queries for immediate UI update
      console.log('🔄 Invalidating queries for UI refresh...');
      queryClient.invalidateQueries({ queryKey: ['contractor-all-tenants'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-projects-with-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-stats'] });
      
      // Force refetch to ensure immediate update
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['contractor-all-tenants'] });
      }, 500);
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
        description: error.message || "אירעה שגיאה לא צפויה במחיקת הדייר",
        variant: "destructive",
      });
    },
  });
};

