import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText, MessageSquare, Bell, Building, Calendar, User, MapPin } from 'lucide-react';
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

  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleMarkAsRead = (notificationId: string) => {
    markAsReadMutation.mutate(notificationId);
  };

  const handleViewRequests = (projectId: string) => {
    setSelectedProjectId(projectId);
  };

  if (projectsLoading || requestsLoading || announcementsLoading) {
    return (
      <Layout title="דף הבית">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="דף הבית">
      <div className="container max-w-6xl mx-auto p-4" dir="rtl">
        {/* Welcome Section */}
        <div className="mb-8 text-right">
          <h1 className="text-3xl font-bold mb-2">שלום, {profile?.full_name || 'דייר'}!</h1>
          <p className="text-gray-600">ברוך הבא למערכת ניהול הדיירים</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-6 text-center">
              <Plus className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <h3 className="font-semibold mb-2">פנייה חדשה</h3>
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

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <h3 className="font-semibold mb-2">הודעות</h3>
              <p className="text-sm text-gray-600 mb-4">צפה בהודעות מהקבלן</p>
              <Button variant="outline" className="w-full">
                צפה בהודעות
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 text-center">
              <FileText className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <h3 className="font-semibold mb-2">מסמכים</h3>
              <p className="text-sm text-gray-600 mb-4">נהל את המסמכים שלך</p>
              <Button variant="outline" className="w-full">
                צפה במסמכים
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Projects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                הפרויקטים שלי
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
                <div className="space-y-4">
                  {tenantProjects.map((project) => (
                    <div key={project.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="text-right">
                          <h4 className="font-semibold">{project.name}</h4>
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
                        <Badge variant="outline">{project.status === 'active' ? 'פעיל' : 'בתכנון'}</Badge>
                      </div>
                      
                      {project.contractor && (
                        <div className="text-sm text-gray-600 mb-3">
                          קבלן: {project.contractor.company_name || project.contractor.full_name}
                        </div>
                      )}
                      
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewRequests(project.id)}
                      >
                        צפה בפניות
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Service Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                פניות אחרונות
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentRequests.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">אין פניות עדיין</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentRequests.map((request) => {
                    const statusInfo = getStatusInfo(request.status);
                    
                    return (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="text-right">
                            <h4 className="font-medium">{request.title}</h4>
                            <p className="text-sm text-gray-600">{request.project?.name}</p>
                          </div>
                          <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                        </div>
                        
                        <div className="flex gap-2 mb-2">
                          <Badge className={getPriorityColor(request.priority)}>
                            {getPriorityName(request.priority)}
                          </Badge>
                          <Badge variant="outline">
                            {getCategoryDisplayName(request.category)}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDateTime(request.created_at)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Announcements */}
        {recentAnnouncements.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                הודעות אחרונות
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAnnouncements.map((announcement) => (
                  <div key={announcement.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-right">
                        <h4 className="font-medium">{announcement.title}</h4>
                        <p className="text-sm text-gray-600">{announcement.project?.name}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDateTime(announcement.created_at)}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700">{announcement.content}</p>
                  </div>
                ))}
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
    </Layout>
  );
};

export default TenantHomePage;
