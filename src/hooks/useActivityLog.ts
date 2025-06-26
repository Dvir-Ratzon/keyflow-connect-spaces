
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface ActivityLogEntry {
  id: string;
  user_id: string;
  project_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
    email: string;
  };
  projects?: {
    name: string;
    address: string;
  };
}

export const useActivityLog = (filters?: {
  action?: string;
  entity_type?: string;
  project_id?: string;
  limit?: number;
}) => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['activity-log', profile?.id, filters],
    queryFn: async (): Promise<ActivityLogEntry[]> => {
      if (!profile?.id) return [];

      let query = supabase
        .from('activity_log')
        .select(`
          *,
          profiles!user_id (
            full_name,
            email
          ),
          projects (
            name,
            address
          )
        `)
        .order('created_at', { ascending: false });

      // Apply filters
      if (filters?.action) {
        query = query.eq('action', filters.action);
      }
      if (filters?.entity_type) {
        query = query.eq('entity_type', filters.entity_type);
      }
      if (filters?.project_id) {
        query = query.eq('project_id', filters.project_id);
      }

      // Apply limit
      const limit = filters?.limit || 50;
      query = query.limit(limit);

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching activity log:', error);
        throw error;
      }

      // Transform the data to match our interface, handling potential type mismatches
      const transformedData: ActivityLogEntry[] = (data || []).map(item => ({
        ...item,
        ip_address: item.ip_address ? String(item.ip_address) : null,
        user_agent: item.user_agent || null,
        details: item.details || {},
      }));

      return transformedData;
    },
    enabled: !!profile?.id,
  });
};

export const useLogActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      action,
      entityType,
      entityId,
      projectId,
      details,
    }: {
      action: string;
      entityType?: string;
      entityId?: string;
      projectId?: string;
      details?: any;
    }) => {
      const { data, error } = await supabase.rpc('log_activity', {
        p_user_id: (await supabase.auth.getUser()).data.user?.id,
        p_action: action,
        p_entity_type: entityType || null,
        p_entity_id: entityId || null,
        p_project_id: projectId || null,
        p_details: details || null,
      });

      if (error) {
        console.error('Error logging activity:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      // Invalidate activity log queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['activity-log'] });
    },
  });
};

// Helper function to get action display name in Hebrew
export const getActionDisplayName = (action: string): string => {
  const actionMap: Record<string, string> = {
    'service_request_created': 'פנייה נוצרה',
    'service_request_status_updated': 'סטטוס פנייה עודכן',
    'response_created': 'תגובה נוספה',
    'announcement_created': 'הודעה נוצרה',
    'user_login': 'התחברות למערכת',
    'user_logout': 'התנתקות מהמערכת',
    'project_created': 'פרויקט נוצר',
    'project_updated': 'פרויקט עודכן',
    'tenant_joined': 'דייר הצטרף לפרויקט',
  };

  return actionMap[action] || action;
};

// Helper function to get entity type display name in Hebrew
export const getEntityTypeDisplayName = (entityType: string | null): string => {
  if (!entityType) return '';

  const entityMap: Record<string, string> = {
    'service_request': 'פנייה',
    'service_request_response': 'תגובה',
    'announcement': 'הודעה',
    'project': 'פרויקט',
    'user': 'משתמש',
  };

  return entityMap[entityType] || entityType;
};
