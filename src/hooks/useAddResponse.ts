
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AddResponseParams {
  serviceRequestId: string;
  message: string;
  isInternal?: boolean;
  isTenantVisible?: boolean;
  files?: File[];
}

export const useAddResponse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      serviceRequestId,
      message,
      isInternal = false,
      isTenantVisible = true,
      files = [],
    }: AddResponseParams) => {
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
        queryKey: ['service-request-data', data.service_request_id] 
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
