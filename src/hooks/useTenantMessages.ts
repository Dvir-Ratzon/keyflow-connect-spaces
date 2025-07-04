
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenantProject } from '@/hooks/useTenantProject';
import { toast } from 'sonner';

interface MessageAttachment {
  file: File;
  id: string;
}

interface SendMessageData {
  subject?: string;
  message: string;
  attachments: MessageAttachment[];
}

export const useTenantMessages = () => {
  const { profile } = useAuth();
  const { data: project } = useTenantProject();
  const queryClient = useQueryClient();
  
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);

  const addAttachment = (file: File) => {
    const newAttachment: MessageAttachment = {
      file,
      id: Math.random().toString(36).substr(2, 9)
    };
    setAttachments(prev => [...prev, newAttachment]);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
  };

  const clearAttachments = () => {
    setAttachments([]);
  };

  const uploadFile = async (file: File, messageId: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${messageId}/${Date.now()}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('tenant-documents')
      .upload(fileName, file);

    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage
      .from('tenant-documents')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const sendMessage = useMutation({
    mutationFn: async (data: SendMessageData) => {
      if (!profile?.id || !project?.contractor?.id) {
        throw new Error('Missing required data');
      }

      // First, create the message
      const { data: message, error: messageError } = await supabase
        .from('tenant_contractor_messages')
        .insert({
          tenant_id: profile.id,
          contractor_id: project.contractor.id,
          project_id: project.id,
          subject: data.subject,
          message: data.message
        })
        .select()
        .single();

      if (messageError) throw messageError;

      // Upload attachments if any
      if (data.attachments.length > 0) {
        const attachmentPromises = data.attachments.map(async (attachment) => {
          const fileUrl = await uploadFile(attachment.file, message.id);
          
          return supabase
            .from('message_attachments')
            .insert({
              message_id: message.id,
              file_name: attachment.file.name,
              file_url: fileUrl,
              file_size: attachment.file.size,
              file_type: attachment.file.type
            });
        });

        await Promise.all(attachmentPromises);
      }

      return message;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-stats'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
      toast.success('ההודעה נשלחה בהצלחה לקבלן');
      clearAttachments();
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      toast.error('שגיאה בשליחת ההודעה');
    }
  });

  return {
    attachments,
    addAttachment,
    removeAttachment,
    clearAttachments,
    sendMessage,
    isSending: sendMessage.isPending
  };
};
