
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ActivityItem {
  id: string;
  contractor_id: string;
  project_id: string;
  activity_type: 'service_request' | 'document_upload' | 'announcement';
  title: string;
  description: string | null;
  metadata: {
    status?: string;
    priority?: string;
    category_id?: string;
    file_size?: number;
    file_type?: string;
    content?: string;
  };
  created_at: string;
  related_entity_id: string | null;
  related_entity_type: 'service_request' | 'document' | 'announcement' | null;
  is_viewed: boolean;
  projects?: {
    name: string;
  };
}

export const useContractorActivity = (contractorId?: string) => {
  const [_, setForceUpdate] = useState(0);

  const markActivityAsRead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('contractor_activities')
        .update({ is_viewed: true })
        .eq('id', id);

      if (error) throw error;
      
      setForceUpdate((n) => n + 1);
    } catch (error) {
      console.error('Error marking activity as read:', error);
    }
  };

  const queryResult = useQuery({
    queryKey: ['contractor-activity', contractorId, _],
    queryFn: async (): Promise<ActivityItem[]> => {
      if (!contractorId) return [];

      try {
        const { data, error } = await supabase
          .from('contractor_activities')
          .select(`
            *,
            projects!contractor_activities_project_id_fkey (
              name
            )
          `)
          .eq('contractor_id', contractorId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (error) {
          console.error('Error fetching contractor activities:', error);
          throw error;
        }

        return (data || []).map(activity => ({
          id: activity.id,
          contractor_id: activity.contractor_id,
          project_id: activity.project_id,
          activity_type: activity.activity_type as 'service_request' | 'document_upload' | 'announcement',
          title: activity.title,
          description: activity.description,
          metadata: (activity.metadata && typeof activity.metadata === 'object' && !Array.isArray(activity.metadata)) 
            ? activity.metadata as {
                status?: string;
                priority?: string;
                category_id?: string;
                file_size?: number;
                file_type?: string;
                content?: string;
              }
            : {},
          created_at: activity.created_at,
          related_entity_id: activity.related_entity_id,
          related_entity_type: activity.related_entity_type as 'service_request' | 'document' | 'announcement' | null,
          is_viewed: activity.is_viewed,
          projects: activity.projects ? { name: activity.projects.name } : undefined
        }));

      } catch (error) {
        console.error('Error fetching contractor activity:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 10 * 60 * 1000, // 10 minutes - activity doesn't need to be real-time
    gcTime: 20 * 60 * 1000, // 20 minutes
  });

  return {
    ...queryResult,
    markActivityAsRead,
  };
};
