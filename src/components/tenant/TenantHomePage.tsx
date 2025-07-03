import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText, MessageSquare, Bell, Clock, CheckCircle } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

const TenantHomePage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showCreateRequest, setShowCreateRequest] = useState(false);

  // פרויקטים של הדייר
  const { data: tenantProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`unit_number, project:project_id (id, name, contractor:contractor_id (company_name, company_logo_url))`)
        .eq('tenant_id', profile.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // פניות אחרונות
  const { data: recentRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['tenant-recent-requests', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const { data, error } = await supabase
        .from('service_requests')
        .select('id, title, status, created_at')
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // הודעות אחרונות
  const { data: recentAnnouncements = [], isLoading: announcementsLoading } = useQuery({
    queryKey: ['tenant-recent-announcements', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const { data, error } = await supabase
        .from('announcements')
        .select('id, title, created_at')
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // סטטיסטיקות
  const tenantStats = {
    totalRequests: recentRequests.length,
    pendingRequests: recentRequests.filter(r => r.status === 'pending').length,
    completedRequests: recentRequests.filter(r => r.status === 'completed').length,
    unreadAnnouncements: recentAnnouncements.length
  };

  if (projectsLoading || requestsLoading || announcementsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center" dir="rtl">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-10" dir="rtl">
      {/* כותרת ממותגת */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 mb-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              {tenantProjects[0]?.project?.contractor?.company_logo_url && (
                <img
                  src={tenantProjects[0].project.contractor.company_logo_url}
                  alt="לוגו קבלן"
                  className="h-10 w-10 object-contain rounded-xl border shadow bg-white"
                />
              )}
              שלום, {profile?.full_name || 'דייר'}
            </h1>
            <p className="text-gray-600 mb-2">{tenantProjects[0]?.project?.contractor?.company_name ? `חברת ${tenantProjects[0].project.contractor.company_name}` : 'החברה שלך'}</p>
          </div>
        </div>
      </div>

      {/* כרטיסיות סטטיסטיקה */}
      <div className="w-full overflow-x-auto">
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 min-w-[600px] md:min-w-0">
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl min-w-[250px]">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-blue-700 mb-1">סה"כ פניות</p>
                <p className="text-2xl font-bold text-blue-900">{tenantStats.totalRequests}</p>
              </div>
              <div className="text-blue-700 flex items-center justify-center"><FileText className="h-8 w-8" /></div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl min-w-[250px]">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-orange-700 mb-1">פניות ממתינות</p>
                <p className="text-2xl font-bold text-orange-900">{tenantStats.pendingRequests}</p>
              </div>
              <div className="text-orange-700 flex items-center justify-center"><Clock className="h-8 w-8" /></div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl min-w-[250px]">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-green-700 mb-1">הושלמו</p>
                <p className="text-2xl font-bold text-green-900">{tenantStats.completedRequests}</p>
              </div>
              <div className="text-green-700 flex items-center justify-center"><CheckCircle className="h-8 w-8" /></div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl min-w-[250px]">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-purple-700 mb-1">הודעות חדשות</p>
                <p className="text-2xl font-bold text-purple-900">{tenantStats.unreadAnnouncements}</p>
              </div>
              <div className="text-purple-700 flex items-center justify-center"><Bell className="h-8 w-8" /></div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* פעולות מהירות */}
      <div className="flex flex-row gap-4 justify-center mt-8 mb-4 w-full max-w-2xl mx-auto">
        <Button className="flex-1 h-12 text-base md:text-lg rounded-xl bg-blue-600 text-white font-bold shadow-md" onClick={() => setShowCreateRequest(true)}>
          <Plus className="h-5 w-5 ml-2" /> פנייה חדשה
        </Button>
        <Button className="flex-1 h-12 text-base md:text-lg rounded-xl bg-white border border-blue-200 text-blue-700 font-bold shadow-sm" variant="outline" onClick={() => navigate('/tenant/announcements')}>
          <MessageSquare className="h-5 w-5 ml-2" /> הודעות
        </Button>
        <Button className="flex-1 h-12 text-base md:text-lg rounded-xl bg-white border border-blue-200 text-blue-700 font-bold shadow-sm" variant="outline" onClick={() => navigate('/tenant/documents')}>
          <FileText className="h-5 w-5 ml-2" /> המסמכים שלי
        </Button>
      </div>

      {/* פניות אחרונות */}
      <div>
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 mt-4">פניות אחרונות</h2>
        {recentRequests.length === 0 ? (
          <Card className="bg-white border-0 shadow-sm p-4 text-center">
            <p className="text-gray-500 mb-2">אין פניות עדיין</p>
            <Button onClick={() => setShowCreateRequest(true)} variant="outline">
              צור פנייה ראשונה
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {recentRequests.map((request) => (
              <Card key={request.id} className="bg-white border-0 shadow-sm p-2 flex flex-row items-center gap-2">
                <div className="flex-1 text-right">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="font-medium text-sm md:text-base">{request.title}</span>
                    <Badge className="text-xs md:text-sm">{request.status === 'completed' ? 'הושלם' : request.status === 'pending' ? 'ממתין' : request.status}</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs md:text-sm text-gray-500">
                    <span>{new Date(request.created_at).toLocaleDateString('he-IL')}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* הודעות אחרונות */}
      {recentAnnouncements.length > 0 && (
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 mt-4">הודעות אחרונות</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {recentAnnouncements.map((announcement) => (
              <Card key={announcement.id} className="bg-white border-0 shadow-sm p-2 flex flex-row items-center gap-2">
                <div className="flex-1 text-right">
                  <div className="font-medium text-sm md:text-base mb-1">{announcement.title}</div>
                  <div className="text-xs md:text-sm text-gray-500 mb-1">{new Date(announcement.created_at).toLocaleDateString('he-IL')}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantHomePage;
