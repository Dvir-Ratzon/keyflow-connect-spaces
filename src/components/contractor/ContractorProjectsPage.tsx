import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Building, Users, Calendar, MoreVertical, Eye, Edit, Trash2 } from 'lucide-react';
import CreateProjectDialog from '@/components/dialogs/CreateProjectDialog';
import { ViewProjectDialog } from '@/components/dialogs/ViewProjectDialog';
import EditProjectDialog from '@/components/dialogs/EditProjectDialog';
import DeleteProjectDialog from '@/components/dialogs/DeleteProjectDialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';
import { contractorLogger } from '@/utils/logger';

interface Project {
  id: string;
  name: string;
  address: string;
  description: string | null;
  status: 'planning' | 'active' | 'completed' | 'paused';
  created_at: string;
  start_date: string | null;
  end_date: string | null;
  contractor_id: string;
  tenant_count: number;
  total_requests: number;
  pending_requests: number;
  completed_requests: number;
  tenants_count: number;
}

const ContractorProjectsPage = () => {
  const { profile } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewProjectId, setViewProjectId] = useState<string | null>(null);
  const [editProjectId, setEditProjectId] = useState<string | null>(null);
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null);

  const { data: projects = [], isLoading, refetch } = useQuery({
    queryKey: ['contractor-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) {
        contractorLogger.warn('No profile ID available for projects fetch');
        return [];
      }

      contractorLogger.debug('Fetching contractor projects', { contractorId: profile.id });

      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          project_tenants(count)
        `)
        .eq('contractor_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) {
        contractorLogger.error('Error fetching projects', error);
        throw error;
      }

      const projectsWithCount = data.map(project => ({
        ...project,
        tenant_count: project.project_tenants?.[0]?.count || 0,
        total_requests: 0,
        pending_requests: 0,
        completed_requests: 0,
        tenants_count: project.project_tenants?.[0]?.count || 0
      }));

      contractorLogger.info('Projects fetched successfully', { 
        contractorId: profile.id,
        projectCount: projectsWithCount.length
      });

      return projectsWithCount;
    },
    enabled: !!profile?.id,
  });

  const handleCreateProject = () => {
    contractorLogger.info('Opening create project dialog');
    setIsCreateDialogOpen(true);
  };

  const handleViewProject = (project: Project) => {
    contractorLogger.info('Opening view project dialog', { projectId: project.id, projectName: project.name });
    setSelectedProject(project);
    setViewProjectId(project.id);
  };

  const handleEditProject = (project: Project) => {
    contractorLogger.info('Opening edit project dialog', { projectId: project.id, projectName: project.name });
    setSelectedProject(project);
    setEditProjectId(project.id);
  };

  const handleDeleteProject = (project: Project) => {
    contractorLogger.info('Opening delete project dialog', { projectId: project.id, projectName: project.name });
    setSelectedProject(project);
    setDeleteProjectId(project.id);
  };

  const handleProjectCreated = () => {
    contractorLogger.info('Project created successfully, refreshing list');
    setIsCreateDialogOpen(false);
    refetch();
  };

  const handleProjectUpdated = () => {
    contractorLogger.info('Project updated successfully, refreshing list');
    setEditProjectId(null);
    setSelectedProject(null);
    refetch();
  };

  const handleProjectDeleted = () => {
    contractorLogger.info('Project deleted successfully, refreshing list');
    setDeleteProjectId(null);
    setSelectedProject(null);
    refetch();
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      planning: { label: 'תכנון', color: 'bg-blue-100 text-blue-800' },
      active: { label: 'פעיל', color: 'bg-green-100 text-green-800' },
      completed: { label: 'הושלם', color: 'bg-gray-100 text-gray-800' },
      paused: { label: 'מושהה', color: 'bg-yellow-100 text-yellow-800' }
    };

    const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.planning;
    
    return (
      <Badge className={statusInfo.color}>
        {statusInfo.label}
      </Badge>
    );
  };

  if (isLoading) {
    contractorLogger.debug('Projects page loading');
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הפרויקטים שלי</h1>
          <p className="text-gray-600 mt-2">נהל את כל הפרויקטים שלך במקום אחד</p>
        </div>
        <Button onClick={handleCreateProject} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          פרויקט חדש
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">אין פרויקטים עדיין</h3>
            <p className="text-gray-600 mb-4">התחל על ידי יצירת הפרויקט הראשון שלך</p>
            <Button onClick={handleCreateProject} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              צור פרויקט חדש
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-gray-900 text-right">
                      {project.name}
                    </CardTitle>
                    <CardDescription className="text-right mt-1">
                      {project.address}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => handleViewProject(project)}>
                        <Eye className="h-4 w-4 ml-2" />
                        צפה בפרויקט
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEditProject(project)}>
                        <Edit className="h-4 w-4 ml-2" />
                        ערוך פרויקט
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleDeleteProject(project)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="h-4 w-4 ml-2" />
                        מחק פרויקט
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  {getStatusBadge(project.status)}
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Users className="h-4 w-4" />
                    <span>{project.tenant_count} דיירים</span>
                  </div>
                </div>

                {project.description && (
                  <p className="text-sm text-gray-600 text-right line-clamp-2">
                    {project.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>
                      נוצר: {project.created_at ? format(new Date(project.created_at), 'dd/MM/yyyy', { locale: he }) : 'לא זמין'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleViewProject(project)}
                    className="flex-1"
                  >
                    צפה בפרויקט
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleEditProject(project)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialogs */}
      <CreateProjectDialog 
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onProjectCreated={handleProjectCreated}
      />

      {viewProjectId && (
        <ViewProjectDialog 
          isOpen={!!viewProjectId}
          onClose={() => {
            setViewProjectId(null);
            setSelectedProject(null);
          }}
          projectId={viewProjectId}
        />
      )}

      {editProjectId && selectedProject && (
        <EditProjectDialog 
          open={!!editProjectId}
          onOpenChange={(open) => {
            if (!open) {
              setEditProjectId(null);
              setSelectedProject(null);
            }
          }}
          project={selectedProject}
        />
      )}

      {deleteProjectId && selectedProject && (
        <DeleteProjectDialog 
          open={!!deleteProjectId}
          onOpenChange={(open) => {
            if (!open) {
              setDeleteProjectId(null);
              setSelectedProject(null);
            }
          }}
          project={selectedProject}
          onConfirm={handleProjectDeleted}
          isDeleting={false}
        />
      )}
    </div>
  );
};

export default ContractorProjectsPage;
