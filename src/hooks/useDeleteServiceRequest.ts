
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { apiLogger } from '@/utils/logger';

export const useDeleteServiceRequest = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (requestId: string) => {
      apiLogger.info('Deleting service request', { requestId });
      
      const { error } = await supabase
        .from('service_requests')
        .delete()
        .eq('id', requestId);

      if (error) {
        apiLogger.error('Error deleting service request', error);
        throw error;
      }
      
      apiLogger.info('Service request deleted successfully');
    },
    onSuccess: () => {
      // Invalidate all relevant queries to ensure UI consistency
      apiLogger.debug('Invalidating queries after deletion');
      
      // Service requests queries
      queryClient.invalidateQueries({ queryKey: ['service-requests-with-files'] });
      queryClient.invalidateQueries({ queryKey: ['service-requests-with-files-and-tenants'] });
      
      // Tenant profiles queries
      queryClient.invalidateQueries({ queryKey: ['tenant-profiles'] });
      
      // Dashboard stats queries  
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-stats'] });
      
      // Activity queries
      queryClient.invalidateQueries({ queryKey: ['contractor-activities'] });
      
      // Any other contractor data
      queryClient.invalidateQueries({ queryKey: ['contractor'] });
      
      toast.success('בקשת השירות נמחקה בהצלחה');
    },
    onError: (error) => {
      apiLogger.error('Error in delete mutation', error);
      toast.error('שגיאה במחיקת בקשת השירות');
    }
  });
};
