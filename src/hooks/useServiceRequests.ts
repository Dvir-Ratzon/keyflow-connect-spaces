
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

export const useServiceRequests = (contractorId?: string) => {
  return useQuery({
    queryKey: ["service-requests", contractorId],
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (!contractorId) return [];

      console.log('Fetching service requests for contractor:', contractorId);

      try {
        const { data, error } = await supabase
          .from('service_requests')
          .select(`
            *,
            service_categories!category_id (
              id,
              name,
              icon,
              color
            )
          `)
          .eq('contractor_id', contractorId)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching service requests:', error);
          throw error;
        }

        console.log('Successfully fetched service requests:', data?.length || 0);
        return data || [];
      } catch (error) {
        console.error('Service requests fetch error:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: (failureCount, error) => {
      console.log('Retrying service requests fetch, attempt:', failureCount + 1);
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useUpdateServiceRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<ServiceRequest> }) => {
      console.log('Updating service request:', id, updates);

      try {
        const { error } = await supabase
          .from('service_requests')
          .update(updates)
          .eq('id', id);

        if (error) {
          console.error('Error updating service request:', error);
          throw error;
        }

        console.log('Successfully updated service request:', id);
      } catch (error) {
        console.error('Service request update error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      toast.success('הפנייה עודכנה בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating service request:', error);
      toast.error('שגיאה בעדכון הפנייה - אנא נסה שוב');
    },
  });
};
