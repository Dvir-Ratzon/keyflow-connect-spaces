
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface ContractorMessage {
  id: string;
  tenant_id: string;
  contractor_id: string;
  project_id: string;
  subject: string | null;
  message: string;
  created_at: string;
  updated_at: string;
  is_read: boolean;
  read_at: string | null;
  tenant?: {
    full_name: string;
    email: string;
    phone: string | null;
  };
  project?: {
    name: string;
  };
  attachments?: {
    id: string;
    file_name: string;
    file_url: string;
    file_size: number | null;
    file_type: string | null;
  }[];
}

export const useContractorMessages = (projectId?: string) => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();

  // Get messages
  const messagesQuery = useQuery({
    queryKey: ['contractor-messages', profile?.id, projectId],
    queryFn: async (): Promise<ContractorMessage[]> => {
      if (!profile?.id) return [];

      let query = supabase
        .from('tenant_contractor_messages')
        .select(`
          *,
          attachments:message_attachments (
            id,
            file_name,
            file_url,
            file_size,
            file_type
          )
        `)
        .eq('contractor_id', profile.id)
        .order('created_at', { ascending: false });

      if (projectId && projectId !== 'all') {
        query = query.eq('project_id', projectId);
      }

      const { data: messages, error } = await query;

      if (error) {
        console.error('Error fetching contractor messages:', error);
        throw error;
      }

      if (!messages) return [];

      // Fetch tenant and project data separately to avoid relationship conflicts
      const tenantIds = Array.from(new Set(messages.map(m => m.tenant_id)));
      const projectIds = Array.from(new Set(messages.map(m => m.project_id)));

      const [tenantsData, projectsData] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, email, phone')
          .in('id', tenantIds),
        supabase
          .from('projects')
          .select('id, name')
          .in('id', projectIds)
      ]);

      if (tenantsData.error) {
        console.error('Error fetching tenants:', tenantsData.error);
      }
      if (projectsData.error) {
        console.error('Error fetching projects:', projectsData.error);
      }

      // Map the data together
      const tenantsMap = new Map(tenantsData.data?.map(t => [t.id, t]) || []);
      const projectsMap = new Map(projectsData.data?.map(p => [p.id, p]) || []);

      return messages.map(message => ({
        ...message,
        tenant: tenantsMap.get(message.tenant_id),
        project: projectsMap.get(message.project_id)
      }));
    },
    enabled: !!profile?.id,
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Mark message as read
  const markAsRead = useMutation({
    mutationFn: async (messageId: string) => {
      const { error } = await supabase
        .from('tenant_contractor_messages')
        .update({
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('id', messageId)
        .eq('contractor_id', profile?.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-messages'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
    },
    onError: (error) => {
      console.error('Error marking message as read:', error);
      toast.error('שגיאה בסימון ההודעה כנקראה');
    }
  });

  // Mark all messages as read
  const markAllAsRead = useMutation({
    mutationFn: async (projectId?: string) => {
      let query = supabase
        .from('tenant_contractor_messages')
        .update({
          is_read: true,
          read_at: new Date().toISOString()
        })
        .eq('contractor_id', profile?.id)
        .eq('is_read', false);

      if (projectId && projectId !== 'all') {
        query = query.eq('project_id', projectId);
      }

      const { error } = await query;
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-messages'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });
      toast.success('כל ההודעות סומנו כנקראו');
    },
    onError: (error) => {
      console.error('Error marking all messages as read:', error);
      toast.error('שגיאה בסימון ההודעות כנקראו');
    }
  });

  return {
    messages: messagesQuery.data || [],
    isLoading: messagesQuery.isLoading,
    error: messagesQuery.error,
    markAsRead,
    markAllAsRead,
    isMarkingAsRead: markAsRead.isPending,
    isMarkingAllAsRead: markAllAsRead.isPending
  };
};
