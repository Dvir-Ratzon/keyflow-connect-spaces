
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Building2, AlertTriangle, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import JoinProjectDialog from '@/components/dialogs/JoinProjectDialog';
import CreateServiceRequestDialog from '@/components/dialogs/CreateServiceRequestDialog';

type Project = Database['public']['Tables']['projects']['Row'];
type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type Announcement = Database['public']['Tables']['announcements']['Row'];
type ProjectTenant = Database['public']['Tables']['project_tenants']['Row'];

const TenantDashboard = () => {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [projectTenants, setProjectTenants] = useState<ProjectTenant[]>([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalRequests: 0,
    pendingRequests: 0,
    completedRequests: 0,
  });
  const [showJoinProject, setShowJoinProject] = useState(false);
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!profile?.id) return;

    try {
      // Fetch project memberships
      const { data: projectTenantsData } = await supabase
        .from('project_tenants')
        .select('*')
        .eq('tenant_id', profile.id);

      const projectIds = projectTenantsData?.map(pt => pt.project_id) || [];

      // Fetch projects the tenant belongs to
      const { data: projectsData } = projectIds.length > 0 
        ? await supabase
            .from('projects')
            .select('*')
            .in('id', projectIds)
            .order('created_at', { ascending: false })
        : { data: [] };

      // Fetch service requests
      const { data: requestsData } = await supabase
        .from('service_requests')
        .select('*')
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false });

      // Fetch announcements for tenant's projects
      const { data: announcementsData } = projectIds.length > 0
        ? await supabase
            .from('announcements')
            .select('*')
            .in('project_id', projectIds)
            .order('created_at', { ascending: false })
        : { data: [] };

      setProjectTenants(projectTenantsData || []);
      setProjects(projectsData || []);
      setServiceRequests(requestsData || []);
      setAnnouncements(announcementsData || []);

      // Calculate stats
      const totalProjects = projectsData?.length || 0;
      const totalRequests = requestsData?.length || 0;
      const pendingRequests = requestsData?.filter(r => r.status === 'pending').length || 0;
      const completedRequests = requestsData?.filter(r => r.status === 'completed').length || 0;

      setStats({
        totalProjects,
        totalRequests,
        pendingRequests,
        completedRequests,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [profile?.id]);

  const getStatusBadge = (status: string) => {
    const statusMap = {
      pending: { label: 'ממתין', variant: 'destructive' as const, icon: Clock },
      in_progress: { label: 'בטיפול', variant: 'default' as const, icon: AlertTriangle },
      completed: { label: 'הושלם', variant: 'secondary' as const, icon: CheckCircle2 },
      cancelled: { label: 'בוטל', variant: 'secondary' as const, icon: AlertTriangle },
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const, icon: AlertTriangle };
  };

  const getPriorityBadge = (priority: string) => {
    const priorityMap = {
      low: { label: 'נמוכה', variant: 'secondary' as const },
      medium: { label: 'בינונית', variant: 'default' as const },
      high: { label: 'גבוהה', variant: 'destructive' as const },
      urgent: { label: 'דחופה', variant: 'destructive' as const },
    };
    return priorityMap[priority as keyof typeof priorityMap] || { label: priority, variant: 'secondary' as const };
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'פרויקט לא ידוע';
  };

  if (loading) {
    return (
      <Layout title="לוח בקרה - דייר">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="לוח בקרה - דייר">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">פרויקטים</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">סה"כ קריאות</CardTitle>
              <AlertTriangle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.totalRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות ממתינות</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pendingRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות שטופלו</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.completedRequests}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={() => setShowJoinProject(true)} variant="outline" className="flex-1">
            <Plus className="mr-2 h-4 w-4" />
            הצטרף לפרויקט
          </Button>
          <Button 
            onClick={() => setShowCreateRequest(true)} 
            className="flex-1"
            disabled={projects.length === 0}
          >
            <Plus className="mr-2 h-4 w-4" />
            קריאת שירות חדשה
          </Button>
        </div>

        {/* No Projects State */}
        {projects.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Building2 className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">אתה עדיין לא חבר באף פרויקט</h3>
              <p className="text-gray-500 text-center mb-6">
                כדי להתחיל להשתמש במערכת, אתה צריך להצטרף לפרויקט באמצעות קוד גישה שקיבלת מהקבלן
              </p>
              <Button onClick={() => setShowJoinProject(true)}>
                <Plus className="mr-2 h-4 w-4" />
                הצטרף לפרויקט
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Announcements */}
        {announcements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                הודעות מהקבלן
              </CardTitle>
              <CardDescription>הודעות אחרונות מהקבלן</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {announcements.slice(0, 3).map((announcement) => (
                  <div key={announcement.id} className="border-r-4 border-blue-500 bg-blue-50 p-4 rounded">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-blue-900">{announcement.title}</h4>
                        <p className="text-blue-800 mt-1">{announcement.content}</p>
                        <p className="text-blue-600 text-sm mt-2">
                          פרויקט: {getProjectName(announcement.project_id)} • {new Date(announcement.created_at).toLocaleDateString('he-IL')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Service Requests */}
        <Card>
          <CardHeader>
            <CardTitle>הקריאות שלי</CardTitle>
            <CardDescription>רשימת קריאות השירות שפתחת</CardDescription>
          </CardHeader>
          <CardContent>
            {serviceRequests.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">עדיין לא פתחת קריאות שירות</p>
                {projects.length > 0 && (
                  <Button 
                    onClick={() => setShowCreateRequest(true)} 
                    className="mt-4"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    פתח קריאה ראשונה
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {serviceRequests.map((request) => {
                  const statusInfo = getStatusBadge(request.status || 'pending');
                  const priorityInfo = getPriorityBadge(request.priority || 'medium');
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <div key={request.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <StatusIcon className="h-4 w-4" />
                            <h4 className="font-medium">{request.title}</h4>
                            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{request.description}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>פרויקט: {getProjectName(request.project_id)}</span>
                            <span>קטגוריה: {request.category}</span>
                            <Badge variant={priorityInfo.variant}>
                              {priorityInfo.label}
                            </Badge>
                            <span>נפתח: {new Date(request.created_at).toLocaleDateString('he-IL')}</span>
                          </div>
                          {request.image_url && (
                            <div className="mt-2">
                              <img 
                                src={request.image_url} 
                                alt="תמונה מצורפת" 
                                className="h-20 w-20 object-cover rounded border"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Projects List */}
        {projects.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>הפרויקטים שלי</CardTitle>
              <CardDescription>פרויקטים שאתה חבר בהם</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map((project) => {
                  const membership = projectTenants.find(pt => pt.project_id === project.id);
                  return (
                    <Card key={project.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {project.description || 'אין תיאור'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div>📍 {project.address}</div>
                          {membership?.unit_number && (
                            <div>🏠 יחידה: {membership.unit_number}</div>
                          )}
                          <div>📅 הצטרפת: {new Date(membership?.joined_at || '').toLocaleDateString('he-IL')}</div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <JoinProjectDialog 
        open={showJoinProject} 
        onOpenChange={setShowJoinProject}
        onProjectJoined={fetchData}
      />

      <CreateServiceRequestDialog
        open={showCreateRequest}
        onOpenChange={setShowCreateRequest}
        projects={projects}
        onRequestCreated={fetchData}
      />
    </Layout>
  );
};

export default TenantDashboard;
