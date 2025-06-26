import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ActivityItem {
  id: string;
  type: 'service_request' | 'announcement' | 'tenant_joined';
  title: string;
  description: string;
  time: string;
  status?: string;
  priority?: string;
  read?: boolean;
}

const READ_KEY = 'contractor_activity_read_ids';

function getReadIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(READ_KEY) || '[]');
  } catch {
    return [];
  }
}

function addReadId(id: string) {
  const ids = getReadIds();
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem(READ_KEY, JSON.stringify(ids));
  }
}

export const useContractorActivity = (contractorId?: string) => {
  const [_, setForceUpdate] = useState(0); // for re-render after marking as read

  const markActivityAsRead = (id: string) => {
    addReadId(id);
    setForceUpdate((n) => n + 1);
  };

  const queryResult = useQuery({
    queryKey: ['contractor-activity', contractorId],
    queryFn: async (): Promise<ActivityItem[]> => {
      if (!contractorId) return [];

      try {
        // Get recent service requests with category information
        const { data: serviceRequests, error: serviceError } = await supabase
          .from('service_requests')
          .select(`
            *,
            service_categories!category_id (
              id,
              name,
              icon,
              color
            )
          `)
          .eq('contractor_id', contractorId)
          .order('created_at', { ascending: false })
          .limit(10);

        if (serviceError) {
          console.error('Error fetching service requests:', serviceError);
          throw serviceError;
        }

        // Get recent announcements
        const { data: announcements, error: announcementError } = await supabase
          .from('announcements')
          .select('*')
          .eq('contractor_id', contractorId)
          .order('created_at', { ascending: false })
          .limit(5);

        if (announcementError) {
          console.error('Error fetching announcements:', announcementError);
          throw announcementError;
        }

        // Get recent tenant joins (from project_tenants for projects owned by this contractor)
        const { data: recentTenants, error: tenantError } = await supabase
          .from('project_tenants')
          .select(`
            *,
            projects!inner(contractor_id),
            profiles!tenant_id(full_name, email)
          `)
          .eq('projects.contractor_id', contractorId)
          .order('joined_at', { ascending: false })
          .limit(5);

        if (tenantError) {
          console.error('Error fetching recent tenants:', tenantError);
          throw tenantError;
        }

        // Combine all activities
        const activities: ActivityItem[] = [];
        const readIds = getReadIds();

        // Add service requests
        (serviceRequests || []).forEach(request => {
          activities.push({
            id: request.id,
            type: 'service_request',
            title: request.title,
            description: `קטגוריה: ${request.service_categories?.name || 'לא ידוע'} - ${request.description}`,
            time: request.created_at,
            status: request.status,
            priority: request.priority || 'medium',
            read: readIds.includes(request.id)
          });
        });

        // Add announcements
        (announcements || []).forEach(announcement => {
          activities.push({
            id: announcement.id,
            type: 'announcement',
            title: announcement.title,
            description: announcement.content,
            time: announcement.created_at,
            read: readIds.includes(announcement.id)
          });
        });

        // Add tenant joins
        (recentTenants || []).forEach(tenant => {
          const tenantName = tenant.profiles?.full_name || tenant.profiles?.email || 'דייר';
          activities.push({
            id: tenant.id,
            type: 'tenant_joined',
            title: 'דייר חדש הצטרף',
            description: `${tenantName} הצטרף לפרויקט`,
            time: tenant.joined_at,
            read: readIds.includes(tenant.id)
          });
        });

        // Sort by time and return latest 10
        return activities
          .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
          .slice(0, 10);

      } catch (error) {
        console.error('Error fetching contractor activity:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    ...queryResult,
    markActivityAsRead,
  };
};
