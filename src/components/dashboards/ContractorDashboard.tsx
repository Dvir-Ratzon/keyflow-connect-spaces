import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Building2, Users, AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import Layout from '@/components/Layout';
import CreateAnnouncementDialog from '@/components/dialogs/CreateAnnouncementDialog';
import ServiceRequestsTable from '@/components/tables/ServiceRequestsTable';
import ProjectCard from '@/components/cards/ProjectCard';
import { ServiceRequestsDialog } from '@/components/dialogs/ServiceRequestsDialog';
import { EnhancedCreateProjectDialog } from '@/components/dialogs/EnhancedCreateProjectDialog';
import { CreateProjectCodeDialog } from '@/components/dialogs/CreateProjectCodeDialog';
import { DeleteProjectDialog } from '@/components/dialogs/DeleteProjectDialog';
import { useQuery } from '@tanstack/react-query';

type Project = Database['public']['Tables']['projects']['Row'];
type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

interface ProjectWithCode extends Project {
  active_code?: string;
  code_exists?: boolean;
}

const ContractorDashboard = () => {
  const { profile } = useAuth();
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
  const [showServiceRequests, setShowServiceRequests] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCodeDialogOpen, setIsCodeDialogOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  // שליפת פרויקטים עם הקודים הפעילים
  const { data: projectsWithActiveCodes = [], isLoading, refetch } = useQuery({
    queryKey: ["contractor-projects-with-codes", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      
      console.log('Fetching projects with active codes for contractor:', profile.id);
      
      // שליפת הפרויקטים של הקבלן
      const { data: projects, error: projectsError } = await supabase
        .from("projects")
        .select("*")
        .eq("contractor_id", profile.id)
        .order('created_at', { ascending: false });
        
      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        throw projectsError;
      }
      
      console.log('Fetched projects:', projects);
      
      // עבור כל פרויקט, שליפת הקוד הפעיל האחרון
      const projectsWithCodes = await Promise.all(
        (projects || []).map(async (project) => {
          const { data: codes, error: codesError } = await supabase
            .from("project_codes")
            .select("*")
            .eq("project_id", project.id)
            .eq("is_active", true)
            .order("created_at", { ascending: false })
            .limit(1);
            
          if (codesError) {
            console.error("Error fetching project code:", codesError);
          }
          
          const activeCode = codes && codes.length > 0 ? codes[0].code : project.access_code;
          
          return {
            ...project,
            active_code: activeCode,
            code_exists: codes && codes.length > 0
          } as ProjectWithCode;
        })
      );
      
      console.log('Projects with active codes:', projectsWithCodes);
      return projectsWithCodes;
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const fetchServiceRequests = async () => {
    if (!profile?.id || profile.role !== 'contractor') {
      return;
    }

    try {
      console.log('Fetching service requests for contractor:', profile.id);
      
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
      const projectIds = projectsWithActiveCodes?.map(p => p.id) || [];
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

      setServiceRequests(requestsData || []);

      // Calculate stats
      const totalProjects = projectsWithActiveCodes?.length || 0;
      const activeProjects = projectsWithActiveCodes?.filter(p => p.status === 'active').length || 0;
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
    }
  };

  useEffect(() => {
    if (projectsWithActiveCodes.length > 0) {
      fetchServiceRequests();
    }
  }, [projectsWithActiveCodes, profile?.id, profile?.role]);

  const handleManageTenants = (project: Project) => {
    // TODO: Implement tenant management
    console.log('Manage tenants for project:', project.name);
  };

  const handleViewServiceRequests = (project: Project) => {
    setSelectedProject(project);
    setShowServiceRequests(true);
  };

  const handleCreateAnnouncement = (project: Project) => {
    setSelectedProject(project);
    setShowCreateAnnouncement(true);
  };

  const handleGenerateCode = (project: Project) => {
    setActiveProject(project);
    setIsCodeDialogOpen(true);
  };

  const handleDeleteProject = (project: Project) => {
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const handleProjectDeleted = () => {
    refetch();
    fetchServiceRequests();
  };

  const handleRefreshData = () => {
    refetch();
    fetchServiceRequests();
  };

  if (isLoading) {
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

  if (!profile) {
    return (
      <Layout title="לוח בקרה - קבלן">
        <div className="text-center py-12">
          <p className="text-gray-500">שגיאה בטעינת פרופיל המשתמש</p>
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
            disabled={projectsWithActiveCodes.length === 0}
          >
            <MessageSquare className="mr-2 h-4 w-4" />
            שלח הודעה
          </Button>
        </div>

        {/* Service Requests Table */}
        <ServiceRequestsTable
          requests={serviceRequests}
          projects={projectsWithActiveCodes}
          onRequestsUpdate={handleRefreshData}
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
            {projectsWithActiveCodes.length === 0 ? (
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
              <div className="space-y-4">
                {projectsWithActiveCodes.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onManageTenants={handleManageTenants}
                    onViewServiceRequests={handleViewServiceRequests}
                    onCreateAnnouncement={handleCreateAnnouncement}
                    onGenerateCode={handleGenerateCode}
                    onDeleteProject={handleDeleteProject}
                    activeCode={project.active_code}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <EnhancedCreateProjectDialog 
        isOpen={showCreateProject} 
        onClose={() => setShowCreateProject(false)}
        profile={profile}
      />

      <CreateAnnouncementDialog
        open={showCreateAnnouncement}
        onOpenChange={setShowCreateAnnouncement}
        projects={projectsWithActiveCodes}
        onAnnouncementCreated={handleRefreshData}
      />

      <ServiceRequestsDialog
        project={selectedProject}
        isOpen={showServiceRequests}
        onClose={() => {
          setShowServiceRequests(false);
          setSelectedProject(null);
        }}
      />

      {isCodeDialogOpen && activeProject && (
        <CreateProjectCodeDialog
          isOpen={isCodeDialogOpen}
          onClose={() => {
            setIsCodeDialogOpen(false);
            setActiveProject(null);
          }}
          project={activeProject}
        />
      )}

      <DeleteProjectDialog
        project={projectToDelete}
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setProjectToDelete(null);
        }}
        onProjectDeleted={handleProjectDeleted}
      />
    </Layout>
  );
};

export default ContractorDashboard;
