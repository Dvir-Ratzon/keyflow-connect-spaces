
import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useTenantProject } from './useTenantProject';
import { toast } from 'sonner';
import type { ChatMessage, Chat } from './useTenantChat';

export const useTenantChatById = (chatId: string | null) => {
  const { user, profile } = useAuth();
  const { data: projectData } = useTenantProject();
  const queryClient = useQueryClient();
  const [isAiTyping, setIsAiTyping] = useState(false);

  // Get specific chat
  const { data: chat, isLoading: chatLoading } = useQuery({
    queryKey: ['chat', chatId],
    queryFn: async () => {
      if (!chatId) return null;

      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .eq('id', chatId)
        .single();

      if (error) throw error;
      return data as Chat;
    },
    enabled: !!chatId
  });

  // Get messages for specific chat
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['chat-messages', chatId],
    queryFn: async () => {
      if (!chatId) return [];

      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as ChatMessage[];
    },
    enabled: !!chatId
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, isAiResponse = false }: { content: string; isAiResponse?: boolean }) => {
      if (!chatId || !user?.id) throw new Error('Chat not initialized');

      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          chat_id: chatId,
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
      queryClient.invalidateQueries({ queryKey: ['chat-messages', chatId] });
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      toast.error('שגיאה בשליחת ההודעה');
    }
  });

  // Get AI response from Edge Function
  const getAiResponse = useCallback(async (userMessage: string) => {
    try {
      setIsAiTyping(true);
      
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: userMessage,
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
  }, [profile, projectData]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    try {
      // Send user message
      await sendMessageMutation.mutateAsync({ content });

      // Get and send AI response
      const aiResponse = await getAiResponse(content);
      await sendMessageMutation.mutateAsync({ 
        content: aiResponse, 
        isAiResponse: true 
      });
    } catch (error) {
      console.error('Error in sendMessage:', error);
    }
  }, [sendMessageMutation, getAiResponse]);

  // Subscribe to real-time updates for this specific chat
  useEffect(() => {
    if (!chatId) return;

    const channel = supabase
      .channel(`chat-messages-${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `chat_id=eq.${chatId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['chat-messages', chatId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId, queryClient]);

  return {
    chat,
    messages,
    isLoading: chatLoading || messagesLoading,
    sendMessage,
    isSending: sendMessageMutation.isPending,
    isAiTyping
  };
};
