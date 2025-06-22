
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Building2, Users, AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import CreateProjectDialog from '@/components/dialogs/CreateProjectDialog';
import CreateAnnouncementDialog from '@/components/dialogs/CreateAnnouncementDialog';
import ServiceRequestsTable from '@/components/tables/ServiceRequestsTable';

type Project = Database['public']['Tables']['projects']['Row'] & {
  project_codes?: { code: string }[];
};
type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorDashboard = () => {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    pendingRequests: 0,
    completedRequests: 0,
    totalTenants: 0,
  });
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!profile?.id) {
      console.log('No profile ID available');
      return;
    }

    if (profile.role !== 'contractor') {
      console.log('User is not a contractor');
      return;
    }

    try {
      console.log('Fetching projects for contractor:', profile.id);
      
      // Fetch projects - the simplified RLS policy will automatically filter by contractor_id
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select(`
          *,
          project_codes(code)
        `)
        .order('created_at', { ascending: false });

      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        throw projectsError;
      }

      console.log('Fetched projects:', projectsData);

      // Fetch service requests for this contractor
      const { data: requestsData, error: requestsError } = await supabase
        .from('service_requests')
        .select('*')
        .eq('contractor_id', profile.id)
        .order('created_at', { ascending: false });

      if (requestsError) {
        console.error('Error fetching service requests:', requestsError);
        throw requestsError;
      }

      // Fetch tenant count for contractor's projects
      const projectIds = projectsData?.map(p => p.id) || [];
      let totalTenants = 0;
      
      if (projectIds.length > 0) {
        const { count, error: tenantError } = await supabase
          .from('project_tenants')
          .select('*', { count: 'exact', head: true })
          .in('project_id', projectIds);

        if (tenantError) {
          console.error('Error fetching tenant count:', tenantError);
        } else {
          totalTenants = count || 0;
        }
      }

      setProjects(projectsData || []);
      setServiceRequests(requestsData || []);

      // Calculate stats
      const totalProjects = projectsData?.length || 0;
      const activeProjects = projectsData?.filter(p => p.status === 'active').length || 0;
      const pendingRequests = requestsData?.filter(r => r.status === 'pending').length || 0;
      const completedRequests = requestsData?.filter(r => r.status === 'completed').length || 0;

      setStats({
        totalProjects,
        activeProjects,
        pendingRequests,
        completedRequests,
        totalTenants,
      });
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Show user-friendly error message
      if (error && typeof error === 'object' && 'message' in error) {
        console.error('Database error:', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [profile?.id, profile?.role]);

  const getStatusBadge = (status: string) => {
    const statusMap = {
      planning: { label: 'תכנון', variant: 'secondary' as const },
      active: { label: 'פעיל', variant: 'default' as const },
      completed: { label: 'הושלם', variant: 'secondary' as const },
      paused: { label: 'מושהה', variant: 'destructive' as const },
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const };
  };

  if (loading) {
    return (
      <Layout title="לוח בקרה - קבלן">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="לוח בקרה - קבלן">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">סה"כ פרויקטים</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">פרויקטים פעילים</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.activeProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות ממתינות</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pendingRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">קריאות שטופלו</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.completedRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">דיירים</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.totalTenants}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={() => setShowCreateProject(true)} className="flex-1">
            <Plus className="mr-2 h-4 w-4" />
            פרויקט חדש
          </Button>
          <Button 
            onClick={() => setShowCreateAnnouncement(true)} 
            variant="outline" 
            className="flex-1"
            disabled={projects.length === 0}
          >
            <MessageSquare className="mr-2 h-4 w-4" />
            שלח הודעה
          </Button>
        </div>

        {/* Service Requests Table */}
        <ServiceRequestsTable
          requests={serviceRequests}
          projects={projects}
          onRequestsUpdate={fetchData}
          isContractor={true}
        />

        {/* Projects Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>הפרויקטים שלי</CardTitle>
                <CardDescription>נהל את הפרויקטים שלך ובקר את הסטטוס</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">אין פרויקטים</h3>
                <p className="mt-1 text-sm text-gray-500">התחל על ידי יצירת הפרויקט הראשון שלך</p>
                <div className="mt-6">
                  <Button onClick={() => setShowCreateProject(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    פרויקט חדש
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map((project) => {
                  const statusInfo = getStatusBadge(project.status || 'planning');
                  const projectCode = project.project_codes?.[0]?.code || project.access_code;
                  return (
                    <Card key={project.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{project.name}</CardTitle>
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        </div>
                        <CardDescription className="line-clamp-2">
                          {project.description || 'אין תיאור'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div>📍 {project.address}</div>
                          <div>🔑 קוד גישה: <span className="font-mono">{projectCode}</span></div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <CreateProjectDialog 
        open={showCreateProject} 
        onOpenChange={setShowCreateProject}
        onProjectCreated={fetchData}
      />

      <CreateAnnouncementDialog
        open={showCreateAnnouncement}
        onOpenChange={setShowCreateAnnouncement}
        projects={projects}
        onAnnouncementCreated={fetchData}
      />
    </Layout>
  );
};

export default ContractorDashboard;
