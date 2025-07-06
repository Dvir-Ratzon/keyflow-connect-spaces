
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ServiceRequestResponse {
  id: string;
  service_request_id: string;
  user_id: string;
  message: string;
  is_internal: boolean;
  is_tenant_visible: boolean;
  created_at: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    role: string;
  };
}

export const useServiceRequestResponses = (serviceRequestId: string) => {
  return useQuery({
    queryKey: ['service-request-responses', serviceRequestId],
    queryFn: async (): Promise<ServiceRequestResponse[]> => {
      if (!serviceRequestId) return [];

      console.log('Fetching responses for service request:', serviceRequestId);

      const { data, error } = await supabase
        .from('service_request_responses')
        .select(`
          *,
          profiles!user_id (
            id,
            full_name,
            email,
            role
          )
        `)
        .eq('service_request_id', serviceRequestId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching responses:', error);
        throw error;
      }

      console.log('Fetched responses:', data);
      return data || [];
    },
    enabled: !!serviceRequestId,
  });
};

export const useAddServiceRequestResponse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      serviceRequestId,
      message,
      isInternal = false,
      isTenantVisible = true,
    }: {
      serviceRequestId: string;
      message: string;
      isInternal?: boolean;
      isTenantVisible?: boolean;
    }) => {
      console.log('Adding service request response:', {
        serviceRequestId,
        message,
        isInternal,
        isTenantVisible
      });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error('User not authenticated');
        throw new Error('User not authenticated');
      }

      console.log('Authenticated user:', user.id);

      const { data, error } = await supabase
        .from('service_request_responses')
        .insert({
          service_request_id: serviceRequestId,
          user_id: user.id,
          message,
          is_internal: isInternal,
          is_tenant_visible: isTenantVisible,
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding response:', error);
        throw error;
      }

      console.log('Response added successfully:', data);
      return data;
    },
    onSuccess: (data) => {
      console.log('Response mutation successful:', data);
      queryClient.invalidateQueries({ 
        queryKey: ['service-request-responses', data.service_request_id] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['service-requests'] 
      });
    },
    onError: (error) => {
      console.error('Error in response mutation:', error);
      toast.error('שגיאה בהוספת התגובה');
    },
  });
};
