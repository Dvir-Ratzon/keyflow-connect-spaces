
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useTenantActivity = () => {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['tenant-activity', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      // Single optimized query to get both service requests and announcements in parallel
      const [{ data: recentRequests }, { data: projectTenants }] = await Promise.all([
        supabase
          .from('service_requests')
          .select('id, title, status, created_at, updated_at')
          .eq('tenant_id', profile.id)
          .order('updated_at', { ascending: false })
          .limit(5),
        supabase
          .from('project_tenants')
          .select('project_id')
          .eq('tenant_id', profile.id)
      ]);

      const projectIds = projectTenants?.map(pt => pt.project_id) || [];

      // Only fetch announcements if there are projects
      let recentAnnouncements = null;
      if (projectIds.length > 0) {
        const { data } = await supabase
          .from('announcements')
          .select('id, title, created_at')
          .in('project_id', projectIds)
          .order('created_at', { ascending: false })
          .limit(3);
        recentAnnouncements = data;
      }

      // Combine and sort activities
      const activities = [
        ...(recentRequests?.map(req => ({
          id: req.id,
          type: 'service_request' as const,
          title: req.title,
          status: req.status,
          date: req.updated_at || req.created_at
        })) || []),
        ...(recentAnnouncements?.map(ann => ({
          id: ann.id,
          type: 'announcement' as const,
          title: ann.title,
          date: ann.created_at
        })) || [])
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      return activities.slice(0, 5);
    },
    enabled: !!profile?.id,
    staleTime: 10 * 60 * 1000, // 10 minutes - activity doesn't change frequently
    gcTime: 20 * 60 * 1000, // 20 minutes
  });
};
