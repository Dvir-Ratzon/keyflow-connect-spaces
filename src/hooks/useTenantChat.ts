
import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantProject } from './useTenantProject';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { tenantLogger } from '@/utils/logger';

export interface ChatFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
}

export interface ChatMessage {
  id: string;
  content: string;
  created_at: string;
  is_ai_response: boolean;
  user_id: string;
  chat_id: string;
  files?: ChatFile[];
}

export interface Chat {
  id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
  last_message_at: string | null;
  tenant_id: string;
  contractor_id: string;
  project_id: string;
}

export const useTenantChat = () => {
  const { user, profile } = useAuth();
  const { data: projectData } = useTenantProject();
  const queryClient = useQueryClient();
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isAiTyping, setIsAiTyping] = useState(false);

  // Get or create chat
  const { data: chat, isLoading: chatLoading } = useQuery({
    queryKey: ['tenant-chat', user?.id, projectData?.id],
    queryFn: async () => {
      if (!user?.id || !projectData?.id || !projectData?.contractor?.id) return null;

      // First try to find existing chat
      const { data: existingChat, error: chatError } = await supabase
        .from('chats')
        .select('*')
        .eq('tenant_id', user.id)
        .eq('project_id', projectData.id)
        .single();

      if (existingChat && !chatError) {
        setCurrentChatId(existingChat.id);
        return existingChat;
      }

      // Create new chat if none exists
      const { data: newChat, error: createError } = await supabase
        .from('chats')
        .insert({
          tenant_id: user.id,
          contractor_id: projectData.contractor.id,
          project_id: projectData.id,
          title: `צ'אט עם ${projectData.contractor.company_name || 'הקבלן'}`
        })
        .select()
        .single();

      if (createError) throw createError;
      
      setCurrentChatId(newChat.id);
      return newChat;
    },
    enabled: !!user?.id && !!projectData?.id && !!projectData?.contractor?.id
  });

  // Get messages for current chat with files
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['chat-messages', currentChatId],
    queryFn: async () => {
      if (!currentChatId) return [];

      // Get messages
      const { data: messagesData, error: messagesError } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_id', currentChatId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      // Get files for all messages
      const { data: filesData, error: filesError } = await supabase
        .from('chat_message_files')
        .select('*')
        .eq('chat_id', currentChatId);

      if (filesError) throw filesError;

      // Combine messages with their files
      const messagesWithFiles = messagesData.map(message => ({
        ...message,
        files: filesData.filter(file => file.message_id === message.id)
      }));

      return messagesWithFiles as ChatMessage[];
    },
    enabled: !!currentChatId
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, isAiResponse = false }: { content: string; isAiResponse?: boolean }) => {
      if (!currentChatId || !user?.id) throw new Error('Chat not initialized');

      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          chat_id: currentChatId,
          user_id: user.id,
          content,
          is_ai_response: isAiResponse
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', currentChatId] });
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      toast.error('שגיאה בשליחת ההודעה');
    }
  });

  // Get AI response from Edge Function
  const getAiResponse = useCallback(async (userMessage: string, providedHistory?: any[]): Promise<string> => {
    try {
      setIsAiTyping(true);
      
      // Use provided history or fall back to current messages state
      const conversationHistory = providedHistory || messages.map(msg => ({
        content: msg.content,
        is_ai_response: msg.is_ai_response,
        created_at: msg.created_at
      }));
      
      tenantLogger.debug('getAiResponse called', {
        userMessage,
        historyLength: conversationHistory.length,
        usingProvidedHistory: !!providedHistory
      });
      
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: userMessage,
          messages: conversationHistory,
          tenantName: profile?.full_name,
          contractorName: projectData?.contractor?.company_name,
          projectName: projectData?.name
        }
      });

      if (error) {
        console.error('Edge function error:', error);
        throw error;
      }

      if (!data.success) {
        console.error('AI chat error:', data.error);
        throw new Error(data.error || 'AI response failed');
      }

      return data.response;
    } catch (error) {
      console.error('Error getting AI response:', error);
      return 'מצטער, אני נתקל בבעיה טכנית. אנא נסה שוב או פנה לקבלן לעזרה.';
    } finally {
      setIsAiTyping(false);
    }
  }, [profile, projectData, messages]);

  // Upload file to storage
  const uploadFile = useCallback(async (file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user?.id}/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('chat-files')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('chat-files')
        .getPublicUrl(filePath);

      return {
        file_name: file.name,
        file_url: publicUrl,
        file_type: file.type,
        file_size: file.size,
        storage_path: filePath
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }, [user?.id]);

  // Send message with files
  const sendMessageWithFiles = useCallback(async (content: string, files: File[] = []) => {
    if (!content.trim() && files.length === 0) return;

    try {
      // Upload files first
      let uploadedFiles: any[] = [];
      if (files.length > 0) {
        uploadedFiles = await Promise.all(files.map(uploadFile));
      }

      // Send user message
      const messageData = await sendMessageMutation.mutateAsync({ content: content || 'קובץ' });

      // Save file references to database
      if (uploadedFiles.length > 0) {
        for (const fileData of uploadedFiles) {
          await supabase
            .from('chat_message_files')
            .insert({
              chat_id: currentChatId,
              message_id: messageData.id,
              file_name: fileData.file_name,
              file_url: fileData.file_url,
              file_type: fileData.file_type,
              file_size: fileData.file_size
            });
        }
      }

      // Get and send AI response for text messages or file uploads
      if (content.trim() || uploadedFiles.length > 0) {
        let messageForAI = content.trim();
        
        // If files were uploaded, add context about them
        if (uploadedFiles.length > 0) {
          const fileInfo = uploadedFiles.map(file => `${file.file_name} (${file.file_type})`).join(', ');
          if (!messageForAI) {
            messageForAI = `המשתמש העלה קבצים: ${fileInfo}`;
          } else {
            messageForAI += `\n\nקבצים מצורפים: ${fileInfo}`;
          }
        }
        
        // Build complete conversation history including the new user message
        const conversationHistory = [...messages.map(msg => ({
          content: msg.content,
          is_ai_response: msg.is_ai_response,
          created_at: msg.created_at
        })), {
          content: messageForAI,
          is_ai_response: false,
          created_at: new Date().toISOString()
        }];
        
        tenantLogger.debug('Sending conversation history to AI', {
          totalMessages: conversationHistory.length,
          lastMessage: conversationHistory[conversationHistory.length - 1],
          previousMessages: conversationHistory.slice(-3, -1) // Show last 2 messages before current
        });
        
        const aiResponse = await getAiResponse(messageForAI, conversationHistory);
        await sendMessageMutation.mutateAsync({ 
          content: aiResponse, 
          isAiResponse: true 
        });
      }
    } catch (error) {
      console.error('Error in sendMessageWithFiles:', error);
      toast.error('שגיאה בשליחת ההודעה או העלאת הקבצים');
    }
  }, [sendMessageMutation, getAiResponse, uploadFile, currentChatId, messages]);

  const sendMessage = useCallback(async (content: string) => {
    await sendMessageWithFiles(content, []);
  }, [sendMessageWithFiles]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!currentChatId) return;

    const channel = supabase
      .channel(`chat-messages-${currentChatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `chat_id=eq.${currentChatId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['chat-messages', currentChatId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentChatId, queryClient]);

  return {
    chat,
    messages,
    isLoading: chatLoading || messagesLoading,
    sendMessage,
    sendMessageWithFiles,
    isSending: sendMessageMutation.isPending,
    isAiTyping
  };
};
