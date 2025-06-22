
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Building2, Users, Settings, Trash2, QrCode } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { EnhancedCreateProjectDialog } from '@/components/dialogs/EnhancedCreateProjectDialog';
import { CreateProjectCodeDialog } from '@/components/dialogs/CreateProjectCodeDialog';
import { DeleteProjectDialog } from '@/components/dialogs/DeleteProjectDialog';
import { Spinner } from '@/components/ui/spinner';

type Project = Database['public']['Tables']['projects']['Row'];

interface ProjectWithCode extends Project {
  active_code?: string;
  code_exists?: boolean;
}

const ContractorProjectsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [isCodeDialogOpen, setIsCodeDialogOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const { data: projectsWithActiveCodes = [], isLoading } = useQuery({
    queryKey: ["contractor-projects-with-codes", profile?.id],
    queryFn: async (): Promise<ProjectWithCode[]> => {
      if (!profile?.id) return [];
      
      const { data: projects, error: projectsError } = await supabase
        .from("projects")
        .select("*")
        .eq("contractor_id", profile.id)
        .order('created_at', { ascending: false });
        
      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        throw projectsError;
      }
      
      const projectsWithCodes = await Promise.all(
        (projects || []).map(async (project): Promise<ProjectWithCode> => {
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
          };
        })
      );
      
      return projectsWithCodes;
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const handleGenerateCode = (project: Project) => {
    setActiveProject(project);
    setIsCodeDialogOpen(true);
  };

  const handleDeleteProject = (project: Project) => {
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const handleProjectDeleted = () => {
    queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes"] });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">פעיל</Badge>;
      case 'inactive':
        return <Badge variant="secondary">לא פעיל</Badge>;
      case 'completed':
        return <Badge variant="outline">הושלם</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הפרויקטים שלי</h1>
          <p className="text-gray-600 mt-2">נהל את הפרויקטים שלך ובקר את הסטטוס</p>
        </div>
        <Button onClick={() => setShowCreateProject(true)}>
          <Plus className="ml-2 h-4 w-4" />
          פרויקט חדש
        </Button>
      </div>

      {projectsWithActiveCodes.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">אין פרויקטים</h3>
            <p className="text-gray-500 mb-6">התחל על ידי יצירת הפרויקט הראשון שלך</p>
            <Button onClick={() => setShowCreateProject(true)}>
              <Plus className="ml-2 h-4 w-4" />
              פרויקט חדש
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsWithActiveCodes.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{project.name}</CardTitle>
                  {getStatusBadge(project.status)}
                </div>
                <CardDescription className="text-right">
                  {project.description || 'אין תיאור'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">כתובת:</span>
                    <span className="font-medium">{project.address}</span>
                  </div>
                  
                  {project.active_code && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">קוד גישה:</span>
                        <span className="font-mono font-bold text-blue-600">{project.active_code}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateCode(project)}
                      className="flex-1"
                    >
                      <QrCode className="ml-2 h-3 w-3" />
                      קוד חדש
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteProject(project)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <EnhancedCreateProjectDialog 
        isOpen={showCreateProject} 
        onClose={() => setShowCreateProject(false)}
        profile={profile}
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
    </div>
  );
};

export default ContractorProjectsPage;
