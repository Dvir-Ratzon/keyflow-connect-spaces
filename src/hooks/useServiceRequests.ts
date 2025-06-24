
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

      const { data, error } = await supabase
        .from('service_requests')
        .select('*')
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching service requests:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useUpdateServiceRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<ServiceRequest> }) => {
      const { error } = await supabase
        .from('service_requests')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      toast.success('הפנייה עודכנה בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating service request:', error);
      toast.error('שגיאה בעדכון הפנייה');
    },
  });
};
