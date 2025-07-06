import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ServiceRequestResponseFile {
  id: string;
  response_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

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
  service_request_response_files?: ServiceRequestResponseFile[];
}

export interface ServiceRequestFile {
  id: string;
  service_request_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

export interface ServiceRequestData {
  id: string;
  title: string;
  description: string;
  created_at: string;
  tenant_id: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    role: string;
  };
  service_request_files?: ServiceRequestFile[];
}

export const useServiceRequestResponses = (serviceRequestId: string) => {
  return useQuery({
    queryKey: ['service-request-responses', serviceRequestId],
    queryFn: async (): Promise<{ responses: ServiceRequestResponse[], request: ServiceRequestData | null }> => {
      if (!serviceRequestId) return { responses: [], request: null };

      console.log('Fetching responses and request data for service request:', serviceRequestId);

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
        console.error('Error fetching responses:', responsesError);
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
        console.error('Error fetching request data:', requestError);
        throw requestError;
      }

      console.log('Fetched responses:', responsesData);
      console.log('Fetched request data:', requestData);
      
      return {
        responses: responsesData || [],
        request: requestData || null
      };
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
      files = [],
    }: {
      serviceRequestId: string;
      message: string;
      isInternal?: boolean;
      isTenantVisible?: boolean;
      files?: File[];
    }) => {
      console.log('Adding service request response:', {
        serviceRequestId,
        message,
        isInternal,
        isTenantVisible,
        filesCount: files.length
      });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error('User not authenticated');
        throw new Error('User not authenticated');
      }

      console.log('Authenticated user:', user.id);

      // First, create the response
      const { data: response, error: responseError } = await supabase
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

      if (responseError) {
        console.error('Error adding response:', responseError);
        throw responseError;
      }

      console.log('Response added successfully:', response);

      // If there are files, upload them
      if (files.length > 0) {
        const uploadPromises = files.map(async (file) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
          const filePath = `responses/${fileName}`;

          // Upload file to storage
          const { error: uploadError } = await supabase.storage
            .from('service-request-images')
            .upload(filePath, file);

          if (uploadError) {
            console.error('Error uploading file:', uploadError);
            throw uploadError;
          }

          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('service-request-images')
            .getPublicUrl(filePath);

          // Save file record to database
          const { error: fileError } = await supabase
            .from('service_request_response_files')
            .insert({
              response_id: response.id,
              file_name: file.name,
              file_url: publicUrl,
              file_type: file.type,
              file_size: file.size,
            });

          if (fileError) {
            console.error('Error saving file record:', fileError);
            throw fileError;
          }
        });

        await Promise.all(uploadPromises);
      }

      return response;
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
