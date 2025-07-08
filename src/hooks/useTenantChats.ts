import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantProject } from './useTenantProject';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface ChatMessage {
  id: string;
  content: string;
  created_at: string;
  is_ai_response: boolean;
  user_id: string;
  chat_id: string;
}

export interface Chat {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  last_message_at: string | null;
  tenant_id: string;
  contractor_id: string;
  project_id: string;
}

export const useTenantChats = () => {
  const { user } = useAuth();
  const { data: projectData } = useTenantProject();
  const queryClient = useQueryClient();
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  // Get all chats for the tenant
  const { data: chats = [], isLoading: chatsLoading } = useQuery({
    queryKey: ['tenant-chats', user?.id, projectData?.id],
    queryFn: async () => {
      if (!user?.id || !projectData?.id) return [];

      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .eq('tenant_id', user.id)
        .eq('project_id', projectData.id)
        .order('last_message_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Chat[];
    },
    enabled: !!user?.id && !!projectData?.id
  });

  // Get messages for current chat
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['chat-messages', currentChatId],
    queryFn: async () => {
      if (!currentChatId) return [];

      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_id', currentChatId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as ChatMessage[];
    },
    enabled: !!currentChatId
  });

  // Create new chat mutation
  const createChatMutation = useMutation({
    mutationFn: async (title: string) => {
      if (!user?.id || !projectData?.id || !projectData?.contractor?.id) {
        throw new Error('Missing required data');
      }

      const { data, error } = await supabase
        .from('chats')
        .insert({
          tenant_id: user.id,
          contractor_id: projectData.contractor.id,
          project_id: projectData.id,
          title
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (newChat) => {
      queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
      setCurrentChatId(newChat.id);
      toast.success('צ\'אט חדש נוצר בהצלחה');
    },
    onError: (error) => {
      console.error('Error creating chat:', error);
      toast.error('שגיאה ביצירת צ\'אט חדש');
    }
  });

  // Delete chat mutation
  const deleteChatMutation = useMutation({
    mutationFn: async (chatId: string) => {
      const { error } = await supabase
        .from('chats')
        .delete()
        .eq('id', chatId);

      if (error) throw error;
      return chatId;
    },
    onSuccess: (deletedChatId) => {
      queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
      if (currentChatId === deletedChatId) {
        setCurrentChatId(null);
      }
      toast.success('הצ\'אט נמחק בהצלחה');
    },
    onError: (error) => {
      console.error('Error deleting chat:', error);
      toast.error('שגיאה במחיקת הצ\'אט');
    }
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
      queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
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

  const createNewChat = useCallback((title?: string) => {
    const defaultTitle = `צ'אט ${new Date().toLocaleDateString('he-IL')} ${new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}`;
    createChatMutation.mutate(title || defaultTitle);
  }, [createChatMutation]);

  const deleteChat = useCallback((chatId: string) => {
    deleteChatMutation.mutate(chatId);
  }, [deleteChatMutation]);

  const selectChat = useCallback((chatId: string) => {
    setCurrentChatId(chatId);
  }, []);

  // Auto-select first chat if none selected
  useEffect(() => {
    if (!currentChatId && chats.length > 0) {
      setCurrentChatId(chats[0].id);
    }
  }, [chats, currentChatId]);

  // Subscribe to real-time updates for chats
  useEffect(() => {
    if (!user?.id || !projectData?.id) return;

    const chatsChannel = supabase
      .channel(`tenant-chats-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chats',
          filter: `tenant_id=eq.${user.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(chatsChannel);
    };
  }, [user?.id, projectData?.id, queryClient]);

  // Subscribe to real-time updates for messages
  useEffect(() => {
    if (!currentChatId) return;

    const messagesChannel = supabase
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
      supabase.removeChannel(messagesChannel);
    };
  }, [currentChatId, queryClient]);

  const currentChat = chats.find(chat => chat.id === currentChatId);

  return {
    chats,
    currentChat,
    messages,
    isLoading: chatsLoading || messagesLoading,
    sendMessage,
    isSending: sendMessageMutation.isPending,
    createNewChat,
    deleteChat,
    selectChat,
    isCreating: createChatMutation.isPending,
    isDeleting: deleteChatMutation.isPending
  };
};