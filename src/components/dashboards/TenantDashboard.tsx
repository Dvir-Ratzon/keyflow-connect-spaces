
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Home, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import JoinProjectDialog from '@/components/dialogs/JoinProjectDialog';
import CreateServiceRequestDialog from '@/components/dialogs/CreateServiceRequestDialog';

type Project = Database['public']['Tables']['projects']['Row'];
type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type ProjectTenant = Database['public']['Tables']['project_tenants']['Row'];

interface ProjectWithDetails extends Project {
  project_tenants: ProjectTenant[];
}

const TenantDashboard = () => {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<ProjectWithDetails[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [showJoinProject, setShowJoinProject] = useState(false);
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!profile?.id) return;

    try {
      // Fetch projects that the tenant belongs to
      const { data: projectsData } = await supabase
        .from('projects')
        .select(`
          *,
          project_tenants(*)
        `)
        .in('id', 
          await supabase
            .from('project_tenants')
            .select('project_id')
            .eq('tenant_id', profile.id)
            .then(({ data }) => data?.map(pt => pt.project_id) || [])
        );

      // Fetch service requests created by the tenant
      const { data: requestsData } = await supabase
        .from('service_requests')
        .select('*')
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false });

      setProjects(projectsData || []);
      setServiceRequests(requestsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [profile?.id]);

  const getRequestStatusBadge = (status: string) => {
    const statusMap = {
      pending: { label: 'ממתין', variant: 'destructive' as const, icon: Clock },
      in_progress: { label: 'בטיפול', variant: 'default' as const, icon: AlertTriangle },
      completed: { label: 'הושלם', variant: 'success' as const, icon: CheckCircle2 },
      cancelled: { label: 'בוטל', variant: 'secondary' as const, icon: AlertTriangle },
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const, icon: AlertTriangle };
  };

  const getPriorityBadge = (priority: string) => {
    const priorityMap = {
      low: { label: 'נמוך', variant: 'secondary' as const },
      medium: { label: 'בינוני', variant: 'default' as const },
      high: { label: 'גבוה', variant: 'destructive' as const },
      urgent: { label: 'דחוף', variant: 'destructive' as const },
    };
    return priorityMap[priority as keyof typeof priorityMap] || { label: priority, variant: 'secondary' as const };
  };

  if (loading) {
    return (
      <Layout title="לוח בקרה - דייר">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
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
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">הפרויקטים שלי</CardTitle>
              <Home className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{projects.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות פתוחות</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {serviceRequests.filter(r => r.status === 'pending' || r.status === 'in_progress').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות שטופלו</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {serviceRequests.filter(r => r.status === 'completed').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Projects Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>הפרויקטים שלי</CardTitle>
                <CardDescription>הפרויקטים בהם אתה רשום כדייר</CardDescription>
              </div>
              <Button onClick={() => setShowJoinProject(true)}>
                <Plus className="mr-2 h-4 w-4" />
                הצטרף לפרויקט
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <Home className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">אין פרויקטים</h3>
                <p className="mt-1 text-sm text-gray-500">הצטרף לפרויקט באמצעות קוד גישה</p>
                <div className="mt-6">
                  <Button onClick={() => setShowJoinProject(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    הצטרף לפרויקט
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((project) => (
                  <Card key={project.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {project.description || 'אין תיאור'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="text-sm text-gray-600">
                          📍 {project.address}
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => {
                            setSelectedProject(project.id);
                            setShowCreateRequest(true);
                          }}
                          className="w-full"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          פתח קריאת שירות
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Service Requests */}
        <Card>
          <CardHeader>
            <CardTitle>קריאות השירות שלי</CardTitle>
            <CardDescription>כל קריאות השירות שפתחת</CardDescription>
          </CardHeader>
          <CardContent>
            {serviceRequests.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">אין קריאות שירות עדיין</p>
              </div>
            ) : (
              <div className="space-y-4">
                {serviceRequests.map((request) => {
                  const statusInfo = getRequestStatusBadge(request.status || 'pending');
                  const priorityInfo = getPriorityBadge(request.priority || 'medium');
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{request.title}</h4>
                          <Badge variant={statusInfo.variant} className="flex items-center gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {statusInfo.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{request.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>קטגוריה: {request.category}</span>
                          <Badge variant={priorityInfo.variant} size="sm">
                            {priorityInfo.label}
                          </Badge>
                          <span>נפתח: {new Date(request.created_at).toLocaleDateString('he-IL')}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <JoinProjectDialog 
        open={showJoinProject} 
        onOpenChange={setShowJoinProject}
        onProjectJoined={fetchData}
      />

      <CreateServiceRequestDialog 
        open={showCreateRequest} 
        onOpenChange={setShowCreateRequest}
        projectId={selectedProject}
        onRequestCreated={fetchData}
      />
    </Layout>
  );
};

export default TenantDashboard;
