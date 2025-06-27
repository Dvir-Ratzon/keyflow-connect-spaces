
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Calendar } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTime } from '@/lib/serviceRequestUtils';

const TenantAnnouncementsPage = () => {
  const { profile } = useAuth();

  // Get tenant's projects first
  const { data: tenantProjects = [] } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('project_tenants')
        .select('project_id')
        .eq('tenant_id', profile.id);

      if (error) throw error;
      return data?.map(pt => pt.project_id) || [];
    },
    enabled: !!profile?.id,
  });

  // Get announcements
  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['tenant-announcements', profile?.id, tenantProjects],
    queryFn: async () => {
      if (!profile?.id || tenantProjects.length === 0) return [];

      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          project:project_id (
            name
          )
        `)
        .in('project_id', tenantProjects)
        .or(`target_tenant_id.is.null,target_tenant_id.eq.${profile.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id && tenantProjects.length > 0,
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">הודעות</h1>
        <p className="text-gray-600">הודעות והכרזות מהקבלן</p>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Bell className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">אין הודעות חדשות</h3>
              <p className="text-gray-600">כל ההודעות מהקבלן יופיעו כאן</p>
            </CardContent>
          </Card>
        ) : (
          announcements.map((announcement) => (
            <Card key={announcement.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="text-right">
                    <CardTitle className="text-xl">{announcement.title}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{announcement.project?.name}</p>
                  </div>
                  <Badge variant="outline">
                    {announcement.target_tenant_id ? 'פרטי' : 'כללי'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4 whitespace-pre-wrap">{announcement.content}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDateTime(announcement.created_at)}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default TenantAnnouncementsPage;
