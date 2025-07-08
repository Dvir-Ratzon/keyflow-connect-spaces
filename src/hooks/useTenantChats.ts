import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantProject } from './useTenantProject';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import type { Chat } from './useTenantChat';

export const useTenantChats = () => {
  const { user } = useAuth();
  const { data: projectData } = useTenantProject();
  const queryClient = useQueryClient();

  // Get all chats for the tenant
  const { data: chats = [], isLoading } = useQuery({
    queryKey: ['tenant-chats', user?.id, projectData?.id],
    queryFn: async () => {
      if (!user?.id || !projectData?.id) return [];

      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .eq('tenant_id', user.id)
        .eq('project_id', projectData.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      return data as Chat[];
    },
    enabled: !!user?.id && !!projectData?.id
  });

  // Create new chat mutation
  const createChatMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id || !projectData?.id || !projectData?.contractor?.id) {
        throw new Error('Missing required data');
      }

      const { data, error } = await supabase
        .from('chats')
        .insert({
          tenant_id: user.id,
          contractor_id: projectData.contractor.id,
          project_id: projectData.id,
          title: 'צ׳אט חדש'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
      toast.success('צ׳אט חדש נוצר בהצלחה');
    },
    onError: (error) => {
      console.error('Error creating chat:', error);
      toast.error('שגיאה ביצירת צ׳אט חדש');
    }
  });

  // Create chat and return its ID
  const createChatAndReturnId = async () => {
    const newChat = await createChatMutation.mutateAsync();
    return newChat.id;
  };

  // Update chat title mutation
  const updateChatTitleMutation = useMutation({
    mutationFn: async ({ chatId, title }: { chatId: string; title: string }) => {
      const { data, error } = await supabase
        .from('chats')
        .update({ title })
        .eq('id', chatId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
      toast.success('שם הצ׳אט עודכן בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating chat title:', error);
      toast.error('שגיאה בעדכון שם הצ׳אט');
    }
  });

  // Delete chat mutation
  const deleteChatMutation = useMutation({
    mutationFn: async (chatId: string) => {
      // First delete all messages in the chat
      await supabase
        .from('chat_messages')
        .delete()
        .eq('chat_id', chatId);

      // Then delete the chat itself
      const { error } = await supabase
        .from('chats')
        .delete()
        .eq('id', chatId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-chats', user?.id, projectData?.id] });
      toast.success('הצ׳אט נמחק בהצלחה');
    },
    onError: (error) => {
      console.error('Error deleting chat:', error);
      toast.error('שגיאה במחיקת הצ׳אט');
    }
  });

  // Subscribe to real-time updates for chats
  useEffect(() => {
    if (!user?.id || !projectData?.id) return;

    const channel = supabase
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
      supabase.removeChannel(channel);
    };
  }, [user?.id, projectData?.id, queryClient]);

  return {
    chats,
    isLoading,
    createChat: createChatMutation.mutate,
    createChatAndReturnId,
    updateChatTitle: updateChatTitleMutation.mutate,
    deleteChat: deleteChatMutation.mutate,
    isCreating: createChatMutation.isPending,
    isUpdating: updateChatTitleMutation.isPending,
    isDeleting: deleteChatMutation.isPending
  };
};