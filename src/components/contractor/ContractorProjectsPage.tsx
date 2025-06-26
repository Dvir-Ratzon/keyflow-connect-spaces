
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Building2, QrCode, Trash2, AlertTriangle, RefreshCw } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { EnhancedCreateProjectDialog } from '@/components/dialogs/EnhancedCreateProjectDialog';
import CreateProjectCodeDialog from '@/components/dialogs/CreateProjectCodeDialog';
import { DeleteProjectDialog } from '@/components/dialogs/DeleteProjectDialog';
import { ProjectCardSkeleton } from '@/components/ui/enhanced-skeleton';
import { toast } from 'sonner';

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

  // Optimized single query to fetch projects with their codes
  const { data: projectsWithActiveCodes = [], isLoading, error, refetch } = useQuery({
    queryKey: ["contractor-projects-with-codes", profile?.id],
    queryFn: async (): Promise<ProjectWithCode[]> => {
      if (!profile?.id) return [];
      
      try {
        // Single optimized query using JOIN to get projects and codes together
        const { data, error } = await supabase
          .from("projects")
          .select(`
            *,
            project_codes!inner(
              code,
              is_active,
              created_at
            )
          `)
          .eq("contractor_id", profile.id)
          .eq("project_codes.is_active", true)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching projects with codes:', error);
          throw new Error(`שגיאה בטעינת הפרויקטים: ${error.message || 'שגיאה לא ידועה'}`);
        }

        // Transform the data to match expected interface
        const projectsWithCodes: ProjectWithCode[] = (data || []).map(project => ({
          ...project,
          active_code: project.project_codes?.[0]?.code,
          code_exists: !!project.project_codes?.[0]?.code
        }));

        // Also fetch projects without codes
        const { data: projectsWithoutCodes, error: noCodes } = await supabase
          .from("projects")
          .select("*")
          .eq("contractor_id", profile.id)
          .not("id", "in", `(${projectsWithCodes.map(p => p.id).join(',') || 'null'})`)
          .order('created_at', { ascending: false });

        if (noCodes) {
          console.warn('Error fetching projects without codes:', noCodes);
        }

        // Combine projects with and without codes
        const allProjects = [
          ...projectsWithCodes,
          ...(projectsWithoutCodes || []).map(project => ({
            ...project,
            active_code: undefined,
            code_exists: false
          }))
        ];

        return allProjects.sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      } catch (error: any) {
        console.error('Error in contractor projects query:', error);
        throw error;
      }
    },
    enabled: !!profile?.id && profile.role === 'contractor',
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const handleGenerateCode = (project: Project) => {
    setActiveProject(project);
    setIsCodeDialogOpen(true);
  };

  const handleDeleteProject = (project: Project) => {
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const handleProjectDeleted = async () => {
    try {
      await queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes"] });
      toast.success('הפרויקט נמחק בהצלחה');
    } catch (error) {
      console.error('Error refreshing projects after deletion:', error);
      toast.error('הפרויקט נמחק אך לא ניתן לרענן את הרשימה');
    }
  };

  const handleRetry = async () => {
    try {
      await refetch();
      toast.success('הנתונים נטענו מחדש');
    } catch (error) {
      toast.error('שגיאה בטעינה מחדש של הנתונים');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">פעיל</Badge>;
      case 'planning':
        return <Badge variant="secondary">תכנון</Badge>;
      case 'paused':
        return <Badge variant="outline">מושהה</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">הושלם</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Early loading state - show immediately when profile doesn't exist yet
  if (!profile && isLoading) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-muted animate-pulse rounded" />
            <div className="h-5 w-64 bg-muted animate-pulse rounded" />
          </div>
          <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // Show loading only when actually loading and profile exists
  if (isLoading && profile?.id) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-muted animate-pulse rounded" />
            <div className="h-5 w-64 bg-muted animate-pulse rounded" />
          </div>
          <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4" dir="rtl">
        <Alert variant="destructive" className="text-right">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error.message || 'שגיאה בטעינת הפרויקטים'}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRetry}
              className="mr-2"
            >
              <RefreshCw className="h-4 w-4 ml-1" />
              נסה שוב
            </Button>
          </AlertDescription>
        </Alert>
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
        <Button onClick={() => setShowCreateProject(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          פרויקט חדש
        </Button>
      </div>

      {projectsWithActiveCodes.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent className="pt-6">
            <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">אין פרויקטים</h3>
            <p className="text-gray-500 mb-6">התחל על ידי יצירת הפרויקט הראשון שלך</p>
            <Button onClick={() => setShowCreateProject(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              פרויקט חדש
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsWithActiveCodes.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg truncate">{project.name}</CardTitle>
                  {getStatusBadge(project.status || 'planning')}
                </div>
                <CardDescription className="text-right line-clamp-2">
                  {project.description || 'אין תיאור'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">כתובת:</span>
                    <span className="font-medium text-right truncate max-w-48">{project.address}</span>
                  </div>
                  
                  {project.active_code ? (
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">קוד גישה:</span>
                        <span className="font-mono font-bold text-blue-600 text-lg">{project.active_code}</span>
                      </div>
                    </div>
                  ) : (
                    <Alert className="text-right">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        לפרויקט זה אין קוד גישה פעיל
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateCode(project)}
                      className="flex-1 gap-2"
                    >
                      <QrCode className="h-3 w-3" />
                      {project.active_code ? 'קוד חדש' : 'צור קוד'}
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
          projectId={activeProject.id}
          onCodeCreated={() => {
            queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes"] });
            toast.success('קוד פרויקט נוצר בהצלחה');
          }}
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
