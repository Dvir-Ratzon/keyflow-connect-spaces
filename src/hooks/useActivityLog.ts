
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { logger } from '@/utils/logger';

interface ActivityLogEntry {
  id: string;
  user_id: string;
  project_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: any;
  created_at: string;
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

      // Since activity_log table doesn't exist in the current schema,
      // we'll return empty array for now
      logger.debug('Activity log functionality not available - table does not exist');
      return [];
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
      // Since activity_log table doesn't exist, we'll just log to console
      logger.info('Activity logged', { action, entityType, entityId, projectId, details });
      return null;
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
