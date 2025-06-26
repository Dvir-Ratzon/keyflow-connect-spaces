
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, Clock, Plus, Home, FileText, Bell, formatDate } from 'lucide-react';
import CreateServiceRequestDialog from '@/components/dialogs/CreateServiceRequestDialog';
import { getStatusInfo, getPriorityColor, getPriorityName } from '@/lib/serviceRequestUtils';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

const TenantHomePage = () => {
  const { user, profile } = useAuth();
  const [showCreateRequest, setShowCreateRequest] = useState(false);

  // Get tenant's projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['tenant-projects', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          *,
          projects (
            id,
            name,
            description,
            address,
            status
          )
        `)
        .eq('tenant_id', user.id);

      if (error) {
        console.error('Error fetching tenant projects:', error);
        throw error;
      }

      return data?.map(pt => pt.projects).filter(Boolean) || [];
    },
    enabled: !!user?.id,
  });

  // Get recent service requests with category information
  const { data: recentRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['tenant-recent-requests', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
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
        .eq('tenant_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching recent requests:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user?.id,
  });

  // Get recent announcements
  const { data: recentAnnouncements = [] } = useQuery({
    queryKey: ['tenant-announcements', user?.id],
    queryFn: async () => {
      if (!user?.id || projects.length === 0) return [];

      const projectIds = projects.map(p => p.id);
      
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .in('project_id', projectIds)
        .order('created_at', { ascending: false })
        .limit(3);

      if (error) {
        console.error('Error fetching announcements:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user?.id && projects.length > 0,
  });

  // Calculate statistics
  const stats = {
    total: recentRequests.length,
    pending: recentRequests.filter(r => r.status === 'pending').length,
    in_progress: recentRequests.filter(r => r.status === 'in_progress').length,
    completed: recentRequests.filter(r => r.status === 'completed').length,
  };

  const handleRequestCreated = () => {
    // Refetch data after creating a request
    // This will be handled by React Query cache invalidation
  };

  if (projectsLoading || requestsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">טוען נתונים...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="container mx-auto p-6 max-w-7xl">
        
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="bg-gradient-to-l from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <h1 className="text-4xl font-bold mb-2">
                  שלום, {profile?.full_name || 'דייר'}! 👋
                </h1>
                <p className="text-blue-100 text-xl">
                  ברוכים הבאים לפורטל הדיירים שלכם
                </p>
              </div>
              <div className="hidden md:block">
                <Home className="w-24 h-24 text-blue-200" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-blue-900 mb-1">{stats.total}</div>
              <div className="text-blue-700 font-medium">סה״כ פניות</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-yellow-900 mb-1">{stats.pending}</div>
              <div className="text-yellow-700 font-medium">ממתינות</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-indigo-900 mb-1">{stats.in_progress}</div>
              <div className="text-indigo-700 font-medium">בטיפול</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-green-900 mb-1">{stats.completed}</div>
              <div className="text-green-700 font-medium">הושלמו</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-gray-200">
              <CardHeader className="bg-gradient-to-l from-indigo-50 to-blue-50 border-b border-gray-200">
                <CardTitle className="text-xl font-bold text-gray-900 text-right flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-600" />
                  פעולות מהירות
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <Button
                  onClick={() => setShowCreateRequest(true)}
                  className="w-full h-14 bg-gradient-to-l from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-lg shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  פנייה חדשה
                </Button>
                
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <div className="text-sm text-gray-600 font-medium text-right">פרויקטים שלי:</div>
                  {projects.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">
                      אין פרויקטים רשומים
                    </p>
                  ) : (
                    projects.map((project) => (
                      <div key={project.id} className="bg-gray-50 rounded-lg p-3">
                        <div className="font-medium text-gray-900 text-right">{project.name}</div>
                        <div className="text-sm text-gray-600 text-right">{project.address}</div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Requests */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-gray-200">
              <CardHeader className="bg-gradient-to-l from-blue-50 to-indigo-50 border-b border-gray-200">
                <CardTitle className="text-xl font-bold text-gray-900 text-right flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  פניות אחרונות
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {recentRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="bg-gray-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                      <FileText className="h-8 w-8 text-gray-300" />
                    </div>
                    <p className="text-gray-500 text-lg font-medium mb-2">אין פניות עדיין</p>
                    <p className="text-gray-400 text-sm">כאשר תיצרו פניות, הן יופיעו כאן</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {recentRequests.map((request) => {
                      const statusInfo = getStatusInfo(request.status);
                      
                      return (
                        <div key={request.id} className="p-6 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Badge className={getPriorityColor(request.priority || 'medium')}>
                                {getPriorityName(request.priority || 'medium')}
                              </Badge>
                              {request.service_categories && (
                                <Badge 
                                  variant="outline"
                                  style={{ borderColor: request.service_categories.color, color: request.service_categories.color }}
                                >
                                  {request.service_categories.icon} {request.service_categories.name}
                                </Badge>
                              )}
                            </div>
                            <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                          </div>
                          <h4 className="font-semibold text-gray-900 text-right text-lg mb-2">{request.title}</h4>
                          <p className="text-gray-600 text-right mb-3 line-clamp-2">{request.description}</p>
                          <div className="text-sm text-gray-500 text-right">
                            {formatDate(request.created_at)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Announcements */}
        {recentAnnouncements.length > 0 && (
          <Card className="shadow-lg border-gray-200 mt-8">
            <CardHeader className="bg-gradient-to-l from-yellow-50 to-orange-50 border-b border-gray-200">
              <CardTitle className="text-xl font-bold text-gray-900 text-right flex items-center gap-2">
                <Bell className="w-5 h-5 text-yellow-600" />
                הודעות אחרונות
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {recentAnnouncements.map((announcement) => (
                  <div key={announcement.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <h4 className="font-semibold text-gray-900 text-right text-lg mb-2">{announcement.title}</h4>
                    <p className="text-gray-600 text-right mb-3 line-clamp-3">{announcement.content}</p>
                    <div className="text-sm text-gray-500 text-right">
                      {formatDate(announcement.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Create Service Request Dialog */}
        <CreateServiceRequestDialog
          open={showCreateRequest}
          onOpenChange={setShowCreateRequest}
          projects={projects}
          onRequestCreated={handleRequestCreated}
        />

      </div>
    </div>
  );
};

export default TenantHomePage;
