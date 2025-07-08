import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import type { ChatMessage, Chat } from './useTenantChat';

export const useTenantChatById = (chatId: string | null) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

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

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    try {
      // Send user message
      await sendMessageMutation.mutateAsync({ content });

      // Simulate AI response
      setTimeout(async () => {
        const aiResponses = [
          'תודה על הפנייה. אעביר את הבקשה לקבלן ואחזור אליך בהקדם.',
          'קיבלתי את ההודעה שלך. הקבלן יטפל בבקשה בהקדם האפשרי.',
          'ההודעה נשלחה בהצלחה לקבלן. תקבל עדכון כשיהיה תגובה.',
          'אני רואה את הבקשה שלך. אעדכן את הקבלן ותקבל מענה בהקדם.'
        ];
        
        const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
        
        await sendMessageMutation.mutateAsync({ 
          content: randomResponse, 
          isAiResponse: true 
        });
      }, 1000 + Math.random() * 2000);
    } catch (error) {
      console.error('Error in sendMessage:', error);
    }
  }, [sendMessageMutation]);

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
    isSending: sendMessageMutation.isPending
  };
};