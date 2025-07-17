import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useMemo } from 'react';

export const useTenantAnnouncementsNew = () => {
  const { profile } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['tenant-announcements-new', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return { announcements: [] };

      // קבלת פרויקטים של הדייר
      const { data: projectData, error: projectError } = await supabase
        .from('project_tenants')
        .select('project_id')
        .eq('tenant_id', profile.id);

      if (projectError) throw projectError;
      
      const projectIds = projectData?.map(pt => pt.project_id) || [];
      
      if (projectIds.length === 0) {
        return { announcements: [] };
      }

      // קבלת הודעות עם קבצים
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
      
      console.log('📢 Fetched announcements:', announcementData?.length || 0);
      console.log('🔍 [TENANT HOOK] Announcements with files:', 
        announcementData?.filter(a => a.announcement_files && a.announcement_files.length > 0).length || 0
      );
      console.log('🔍 [TENANT HOOK] All announcements:', announcementData?.map(a => ({ 
        id: a.id, 
        title: a.title, 
        files: a.announcement_files?.length || 0 
      })));
      
      return {
        announcements: announcementData || []
      };
    },
    enabled: !!profile?.id,
    staleTime: 5 * 60 * 1000, // 5 דקות
    gcTime: 15 * 60 * 1000, // 15 דקות
  });

  // חישוב סטטיסטיקות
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