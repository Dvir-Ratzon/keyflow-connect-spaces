
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useMemo } from 'react';

export const useTenantAnnouncementsOptimized = () => {
  const { profile } = useAuth();

  // Single optimized query that fetches both projects and announcements
  const { data, isLoading, error } = useQuery({
    queryKey: ['tenant-announcements-optimized', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return { projects: [], announcements: [] };

      // First get tenant's projects
      const { data: projectData, error: projectError } = await supabase
        .from('project_tenants')
        .select('project_id')
        .eq('tenant_id', profile.id);

      if (projectError) throw projectError;
      
      const projectIds = projectData?.map(pt => pt.project_id) || [];
      
      if (projectIds.length === 0) {
        return { projects: projectIds, announcements: [] };
      }

      // Then get announcements for those projects with files
      const { data: announcementData, error: announcementError } = await supabase
        .from('announcements')
        .select(`
          *,
          project:project_id (
            name
          ),
          announcement_files (
            id,
            file_name,
            file_url,
            file_type,
            file_size
          )
        `)
        .in('project_id', projectIds)
        .or(`target_tenant_id.is.null,target_tenant_id.eq.${profile.id}`)
        .order('created_at', { ascending: false });

      if (announcementError) throw announcementError;
      
      return {
        projects: projectIds,
        announcements: announcementData || []
      };
    },
    enabled: !!profile?.id,
    staleTime: 15 * 60 * 1000, // 15 minutes cache - announcements don't change frequently
    gcTime: 30 * 60 * 1000, // 30 minutes garbage collection
    select: (data) => data, // Direct pass-through, no additional processing
  });

  // Memoized statistics calculation
  const stats = useMemo(() => {
    if (!data?.announcements) {
      return { total: 0, personal: 0, general: 0, today: 0 };
    }

    const announcements = data.announcements;
    const today = new Date().toDateString();

    return {
      total: announcements.length,
      personal: announcements.filter(a => a.target_tenant_id).length,
      general: announcements.filter(a => !a.target_tenant_id).length,
      today: announcements.filter(a => {
        const announcementDate = new Date(a.created_at).toDateString();
        return today === announcementDate;
      }).length
    };
  }, [data?.announcements]);

  return {
    announcements: data?.announcements || [],
    stats,
    isLoading,
    error
  };
};
