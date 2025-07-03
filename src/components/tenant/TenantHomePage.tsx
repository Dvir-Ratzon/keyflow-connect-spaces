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
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8" dir="rtl">
      {/* Branded Header */}
      <div className="bg-gradient-to-l from-blue-100 to-indigo-50 rounded-2xl p-6 border border-blue-200 shadow flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 flex items-center gap-3">
            <Building className="h-9 w-9 text-blue-600" />
            שלום, {profile?.full_name || 'דייר'}!
          </h1>
          <p className="text-gray-700 mb-2 text-lg">
            ברוך הבא למערכת השירות של {tenantProjects[0]?.contractor?.company_name ? tenantProjects[0].contractor.company_name : 'החברה שלך'} — כל מה שתצטרך במקום אחד.
          </p>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">נתונים מעודכנים בזמן אמת</span>
          </div>
        </div>
        {tenantProjects[0]?.contractor?.company_logo_url && (
          <img
            src={tenantProjects[0].contractor.company_logo_url}
            alt="לוגו קבלן"
            className="h-20 w-20 object-contain rounded-xl border shadow bg-white mx-auto md:mx-0"
          />
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-blue-100 to-blue-50 border-0 shadow-md">
          <CardContent className="p-4 flex flex-col items-center">
            <Wrench className="h-7 w-7 text-blue-600 mb-1" />
            <span className="text-xs text-gray-600">סה"כ פניות</span>
            <span className="text-2xl font-bold text-blue-900">{tenantStats.totalRequests}</span>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-100 to-orange-50 border-0 shadow-md">
          <CardContent className="p-4 flex flex-col items-center">
            <Clock className="h-7 w-7 text-orange-600 mb-1" />
            <span className="text-xs text-gray-600">פניות ממתינות</span>
            <span className="text-2xl font-bold text-orange-700">{tenantStats.pendingRequests}</span>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-100 to-green-50 border-0 shadow-md">
          <CardContent className="p-4 flex flex-col items-center">
            <CheckCircle className="h-7 w-7 text-green-600 mb-1" />
            <span className="text-xs text-gray-600">פניות הושלמו</span>
            <span className="text-2xl font-bold text-green-700">{tenantStats.completedRequests}</span>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-100 to-red-50 border-0 shadow-md">
          <CardContent className="p-4 flex flex-col items-center">
            <AlertTriangle className="h-7 w-7 text-red-600 mb-1" />
            <span className="text-xs text-gray-600">פניות דחופות</span>
            <span className="text-2xl font-bold text-red-700">{tenantStats.urgentRequests}</span>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-100 to-purple-50 border-0 shadow-md">
          <CardContent className="p-4 flex flex-col items-center">
            <Bell className="h-7 w-7 text-purple-600 mb-1" />
            <span className="text-xs text-gray-600">הודעות חדשות</span>
            <span className="text-2xl font-bold text-purple-700">{tenantStats.unreadAnnouncements}</span>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 bg-white">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <Plus className="h-10 w-10 mb-2 text-blue-500" />
            <h3 className="font-semibold mb-2 text-lg">פנייה חדשה</h3>
            <p className="text-sm text-gray-600 mb-4">צור פנייה חדשה לקבלן</p>
            <Button 
              onClick={() => setShowCreateRequest(true)}
              disabled={tenantProjects.length === 0}
              className="w-full"
            >
              צור פנייה
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 bg-white">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <MessageSquare className="h-10 w-10 mb-2 text-green-500" />
            <h3 className="font-semibold mb-2 text-lg">הודעות</h3>
            <p className="text-sm text-gray-600 mb-4">צפה בהודעות מהקבלן</p>
            <Button variant="outline" className="w-full" onClick={handleNavigateToAnnouncements}>
              צפה בהודעות
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 bg-white">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <FileText className="h-10 w-10 mb-2 text-purple-500" />
            <h3 className="font-semibold mb-2 text-lg">מסמכים</h3>
            <p className="text-sm text-gray-600 mb-4">נהל את המסמכים שלך</p>
            <Button variant="outline" className="w-full" onClick={() => navigate('/tenant/documents')}>
              צפה במסמכים
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* My Project */}
        <Card className="bg-white shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Building className="h-5 w-5" />
              הפרויקט שלי
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tenantProjects.length === 0 ? (
              <div className="text-center py-8">
                <Building className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 mb-4">אינך משויך לאף פרויקט עדיין</p>
                <Button variant="outline">הצטרף לפרויקט</Button>
              </div>
            ) : (
              <div className="space-y-4 overflow-x-auto">
                {tenantProjects.map((project) => (
                  <div key={project.id} className="border rounded-xl p-4 bg-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="text-right flex-1">
                      <h4 className="font-semibold text-lg">{project.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                        <MapPin className="h-4 w-4" />
                        <span>{project.address}</span>
                      </div>
                      {project.unit_number && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                          <User className="h-4 w-4" />
                          <span>דירה {project.unit_number}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant="outline" className={project.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {project.status === 'active' ? 'פעיל' : 'בתכנון'}
                      </Badge>
                      {project.contractor && (
                        <div className="text-xs text-gray-600 p-2 bg-white rounded border mt-2">
                          <strong>קבלן:</strong> {project.contractor.company_name || project.contractor.full_name}
                        </div>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewRequests(project.id)}
                        className="w-full"
                      >
                        צפה בפניות
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Service Requests */}
        <Card className="bg-white shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Wrench className="h-5 w-5" />
              פניות אחרונות
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentRequests.length === 0 ? (
              <div className="text-center py-8">
                <Wrench className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 mb-4">אין פניות עדיין</p>
                <Button 
                  onClick={() => setShowCreateRequest(true)}
                  disabled={tenantProjects.length === 0}
                  variant="outline"
                >
                  צור פנייה ראשונה
                </Button>
              </div>
            ) : (
              <div className="space-y-4 overflow-x-auto">
                {recentRequests.map((request) => {
                  const statusInfo = getStatusInfo(request.status);
                  return (
                    <div key={request.id} className="border rounded-xl p-4 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="text-right flex-1">
                        <h4 className="font-medium">{request.title}</h4>
                        <p className="text-sm text-gray-600">{request.project?.name}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge className={getPriorityColor(request.priority)}>
                            {getPriorityName(request.priority)}
                          </Badge>
                          <Badge variant="outline">
                            {getCategoryDisplayName(request.category)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDateTime(request.created_at)}</span>
                        </div>
                      </div>
                      <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                    </div>
                  );
                })}
                {recentRequests.length > 0 && (
                  <div className="pt-4 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleNavigateToServiceRequests}
                      className="w-full"
                    >
                      צפה בכל הפניות
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Announcements */}
      {recentAnnouncements.length > 0 && (
        <Card className="bg-white shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Bell className="h-5 w-5" />
              הודעות אחרונות
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 overflow-x-auto">
              {recentAnnouncements.map((announcement) => (
                <div key={announcement.id} className="border rounded-xl p-4 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="text-right flex-1">
                    <h4 className="font-medium">{announcement.title}</h4>
                    <p className="text-sm text-gray-600">{announcement.project?.name}</p>
                    <p className="text-sm text-gray-700 mt-2">{announcement.content}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDateTime(announcement.created_at)}</span>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleNavigateToAnnouncements}
                  className="w-full"
                >
                  צפה בכל ההודעות
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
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
