import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText, MessageSquare, Bell, Building, Calendar, User, MapPin, Clock, AlertTriangle, CheckCircle, Wrench, Lock } from 'lucide-react';
import { toast } from 'sonner';
import CreateServiceRequestDialog from '@/components/dialogs/CreateServiceRequestDialog';
import { ViewServiceRequestsDialog } from '@/components/dialogs/ViewServiceRequestsDialog';
import { Spinner } from '@/components/ui/spinner';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';

// Helper function to get category display name
const getCategoryDisplayName = (category: string) => {
  const categoryMap: { [key: string]: string } = {
    'electricity': 'חשמל',
    'plumbing': 'אינסטלציה',
    'hvac': 'מיזוג אוויר',
    'gas': 'גז',
    'dampness': 'רטיבות',
    'windows': 'חלונות',
    'doors': 'דלתות',
    'cleaning': 'ניקיון',
    'painting': 'צביעה',
    'other': 'אחר'
  };
  return categoryMap[category] || category;
};

const TenantHomePage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Get tenant's projects  
  const { data: tenantProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            id,
            name,
            address,
            description,
            status,
            profiles:contractor_id (
              full_name,
              company_name,
              company_logo_url
            )
          )
        `)
        .eq('tenant_id', profile.id);
      if (error) throw error;
      return data?.map((pt: any) => ({
        ...pt.project,
        unit_number: pt.unit_number,
        joined_at: pt.joined_at,
        contractor: pt.project?.profiles
      })).filter(Boolean) || [];
    },
    enabled: !!profile?.id,
  });

  // Get recent service requests
  const { data: recentRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['tenant-recent-requests', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          project:project_id (
            name
          )
        `)
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Get recent announcements
  const { data: recentAnnouncements = [], isLoading: announcementsLoading } = useQuery({
    queryKey: ['tenant-recent-announcements', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      const projectIds = tenantProjects.map(p => p.id);
      if (projectIds.length === 0) return [];
      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          project:project_id (
            name
          )
        `)
        .in('project_id', projectIds)
        .or(`target_tenant_id.is.null,target_tenant_id.eq.${profile.id}`)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id && tenantProjects.length > 0,
  });

  // Calculate tenant statistics
  const tenantStats = {
    totalRequests: recentRequests.length,
    pendingRequests: recentRequests.filter(r => r.status === 'pending').length,
    completedRequests: recentRequests.filter(r => r.status === 'completed').length,
    urgentRequests: recentRequests.filter(r => r.priority === 'high').length,
    unreadAnnouncements: recentAnnouncements.length
  };

  const handleViewRequests = (projectId: string) => {
    setSelectedProjectId(projectId);
  };

  const handleNavigateToAnnouncements = () => {
    navigate('/tenant/announcements');
  };

  const handleNavigateToServiceRequests = () => {
    navigate('/tenant/service-requests');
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
      {/* כותרת ממותגת בסגנון קבלנים */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 mb-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              {tenantProjects[0]?.contractor?.company_logo_url && (
                <img
                  src={tenantProjects[0].contractor.company_logo_url}
                  alt="לוגו קבלן"
                  className="h-10 w-10 object-contain rounded-xl border shadow bg-white"
                />
              )}
              שלום, {profile?.full_name || 'דייר'}
            </h1>
            <p className="text-gray-600 mb-2">{tenantProjects[0]?.contractor?.company_name ? `חברת ${tenantProjects[0].contractor.company_name}` : 'החברה שלך'}</p>
            <div className="flex items-center gap-2 text-gray-600">
              <span className="inline-block bg-blue-100 p-2 rounded-xl"><svg className="h-5 w-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" /></svg></span>
              <span className="text-sm font-medium">נתונים מעודכנים בזמן אמת</span>
            </div>
          </div>
        </div>
      </div>

      {/* סטטיסטיקות בסגנון קבלנים */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="text-right">
              <p className="text-sm font-medium text-blue-700 mb-1">סה"כ פניות</p>
              <p className="text-2xl font-bold text-blue-900">{tenantStats.totalRequests}</p>
            </div>
            <span className="text-blue-700"><svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 13h6M9 17h6M9 9h.01M12 3v1m0 16v1m8.485-8.485l-1.414 1.414M4.929 19.071l-1.414-1.414M21 12h-1M4 12H3m2.343-7.071l1.414 1.414" /></svg></span>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="text-right">
              <p className="text-sm font-medium text-orange-700 mb-1">פניות ממתינות</p>
              <p className="text-2xl font-bold text-orange-900">{tenantStats.pendingRequests}</p>
            </div>
            <span className="text-orange-700"><svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" /></svg></span>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="text-right">
              <p className="text-sm font-medium text-green-700 mb-1">הושלמו</p>
              <p className="text-2xl font-bold text-green-900">{tenantStats.completedRequests}</p>
            </div>
            <span className="text-green-700"><svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /></svg></span>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200 bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="text-right">
              <p className="text-sm font-medium text-purple-700 mb-1">הודעות חדשות</p>
              <p className="text-2xl font-bold text-purple-900">{tenantStats.unreadAnnouncements}</p>
            </div>
            <span className="text-purple-700"><svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg></span>
          </CardContent>
        </Card>
      </div>

      {/* פעולות מהירות */}
      <div className="flex flex-row gap-4 justify-center mt-8 mb-4 w-full max-w-2xl mx-auto">
        <Button className="flex-1 h-12 text-base md:text-lg rounded-xl bg-blue-600 text-white font-bold shadow-md" onClick={() => setShowCreateRequest(true)}>
          <Plus className="h-5 w-5 ml-2" /> פנייה חדשה
        </Button>
        <Button className="flex-1 h-12 text-base md:text-lg rounded-xl bg-white border border-blue-200 text-blue-700 font-bold shadow-sm" variant="outline" onClick={handleNavigateToAnnouncements}>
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
            <Wrench className="h-10 w-10 mx-auto text-gray-400 mb-2" />
            <p className="text-gray-500 mb-2">אין פניות עדיין</p>
            <Button onClick={() => setShowCreateRequest(true)} disabled={tenantProjects.length === 0} variant="outline">
              צור פנייה ראשונה
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {recentRequests.map((request) => {
              const statusInfo = getStatusInfo(request.status);
              return (
                <Card key={request.id} className="bg-white border-0 shadow-sm p-2 flex flex-row items-center gap-2">
                  <div className="flex-1 text-right">
                    <div className="flex items-center gap-1 mb-1">
                      <span className="font-medium text-sm md:text-base">{request.title}</span>
                      <Badge className={statusInfo.color + ' text-xs md:text-sm'}>{statusInfo.label}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs md:text-sm text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDateTime(request.created_at)}</span>
                      <span>• {request.project?.name}</span>
                    </div>
                  </div>
                  <Badge className={getPriorityColor(request.priority) + ' text-xs md:text-sm'}>{getPriorityName(request.priority)}</Badge>
                </Card>
              );
            })}
            <Button variant="ghost" className="w-full mt-2 text-blue-700" onClick={handleNavigateToServiceRequests}>
              לכל הפניות
            </Button>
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
                  <div className="text-xs md:text-sm text-gray-500 mb-1">{announcement.project?.name}</div>
                  <div className="text-xs md:text-sm text-gray-700">{announcement.content}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Calendar className="h-3 w-3 text-gray-400" />
                  <span className="text-xs md:text-sm text-gray-500">{formatDateTime(announcement.created_at)}</span>
                </div>
              </Card>
            ))}
            <Button variant="ghost" className="w-full mt-2 text-blue-700" onClick={handleNavigateToAnnouncements}>
              לכל ההודעות
            </Button>
          </div>
        </div>
      )}

      <CreateServiceRequestDialog
        open={showCreateRequest}
        onOpenChange={setShowCreateRequest}
        projects={tenantProjects}
        onRequestCreated={() => {
          queryClient.invalidateQueries({ queryKey: ['tenant-recent-requests'] });
          setShowCreateRequest(false);
        }}
      />

      {selectedProjectId && (
        <ViewServiceRequestsDialog
          isOpen={!!selectedProjectId}
          onClose={() => setSelectedProjectId(null)}
          projectId={selectedProjectId}
        />
      )}
    </div>
  );
};

export default TenantHomePage;
