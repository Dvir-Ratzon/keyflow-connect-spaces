
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ServiceRequestResponse, ServiceRequestData } from '@/types/serviceRequests';
import { apiLogger } from '@/utils/logger';

export const useServiceRequestData = (serviceRequestId: string) => {
  return useQuery({
    queryKey: ['service-request-data', serviceRequestId],
    queryFn: async (): Promise<{ responses: ServiceRequestResponse[], request: ServiceRequestData | null }> => {
      if (!serviceRequestId) return { responses: [], request: null };

      apiLogger.info('Fetching responses and request data for service request', { serviceRequestId });

      // Fetch responses
      const { data: responsesData, error: responsesError } = await supabase
        .from('service_request_responses')
        .select(`
          *,
          profiles!user_id (
            id,
            full_name,
            email,
            role
          ),
          service_request_response_files (
            id,
            response_id,
            file_name,
            file_url,
            file_type,
            file_size,
            created_at
          )
        `)
        .eq('service_request_id', serviceRequestId)
        .order('created_at', { ascending: true });

      if (responsesError) {
        apiLogger.error('Error fetching responses', responsesError);
        throw responsesError;
      }

      // Fetch original service request data
      const { data: requestData, error: requestError } = await supabase
        .from('service_requests')
        .select(`
          id,
          title,
          description,
          created_at,
          tenant_id,
          profiles!tenant_id (
            id,
            full_name,
            email,
            role
          ),
          service_request_files (
            id,
            service_request_id,
            file_name,
            file_url,
            file_type,
            file_size,
            created_at
          )
        `)
        .eq('id', serviceRequestId)
        .single();

      if (requestError) {
        apiLogger.error('Error fetching request data', requestError);
        throw requestError;
      }

      apiLogger.debug('Fetched responses and request data', { 
        responsesCount: responsesData?.length || 0,
        requestData: !!requestData 
      });
      
      return {
        responses: responsesData || [],
        request: requestData || null
      };
    },
    enabled: !!serviceRequestId,
  });
};
