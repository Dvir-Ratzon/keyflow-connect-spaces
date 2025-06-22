
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Building, FileText, MessageSquare, Wrench, Building2, Home, Calendar, Users, Plus, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import { ViewServiceRequestsDialog } from "@/components/dialogs/ViewServiceRequestsDialog";
import { ViewAnnouncementsDialog } from "@/components/dialogs/ViewAnnouncementsDialog";
import JoinProjectDialog from "@/components/dialogs/JoinProjectDialog";

const TenantDashboard = () => {
  const { user, profile, signOut } = useAuth();
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  console.log('TenantDashboard - User:', user?.id, 'Profile:', profile);

  // שאילתה לקבלת הפרויקטים המשויכים לדייר
  const { data: projects, isLoading: projectsLoading, error: projectsError, refetch: refetchProjects } = useQuery({
    queryKey: ['tenant-projects', user?.id],
    queryFn: async () => {
      if (!user?.id) {
        console.log('No user ID available');
        return [];
      }

      console.log('Fetching projects for tenant:', user.id);
      
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          unit_number,
          project:project_id (
            id,
            name,
            address,
            contractor_id,
            status,
            access_code,
            project_code,
            created_at,
            updated_at,
            start_date,
            end_date,
            description,
            contractor:contractor_id (
              id,
              full_name,
              email,
              phone
            )
          )
        `)
        .eq('tenant_id', user.id);

      if (error) {
        console.error('Error fetching tenant projects:', error);
        throw error;
      }

      console.log('Tenant projects fetched successfully:', data);
      return data || [];
    },
    enabled: !!user?.id,
  });

  // שאילתה לקבלת מספר בקשות השירות לכל פרויקט
  const { data: serviceRequestCounts } = useQuery({
    queryKey: ['service-request-counts', user?.id],
    queryFn: async () => {
      if (!user?.id || !projects?.length) return {};

      const projectIds = projects.map(p => p.project?.id).filter(Boolean);
      
      const { data, error } = await supabase
        .from('service_requests')
        .select('project_id, status')
        .eq('tenant_id', user.id)
        .in('project_id', projectIds);

      if (error) {
        console.error('Error fetching service request counts:', error);
        return {};
      }

      // ספירת בקשות לפי פרויקט וסטטוס
      const counts: Record<string, { total: number; pending: number; inProgress: number; completed: number }> = {};
      
      data?.forEach(request => {
        if (!counts[request.project_id]) {
          counts[request.project_id] = { total: 0, pending: 0, inProgress: 0, completed: 0 };
        }
        counts[request.project_id].total++;
        switch (request.status) {
          case 'pending':
            counts[request.project_id].pending++;
            break;
          case 'in_progress':
            counts[request.project_id].inProgress++;
            break;
          case 'completed':
            counts[request.project_id].completed++;
            break;
        }
      });

      return counts;
    },
    enabled: !!user?.id && !!projects?.length,
  });

  const handleJoinProjectSuccess = () => {
    refetchProjects();
    toast.success('הצטרפת לפרויקט בהצלחה!');
  };

  const handleDialogOpen = (dialogName: string, projectId?: string) => {
    setSelectedProjectId(projectId || '');
    setActiveDialog(dialogName);
  };

  const handleCloseDialog = () => {
    setActiveDialog(null);
    setSelectedProjectId('');
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      planning: { label: 'בתכנון', variant: 'secondary' as const },
      active: { label: 'פעיל', variant: 'default' as const },
      completed: { label: 'הושלם', variant: 'outline' as const },
      paused: { label: 'מושהה', variant: 'destructive' as const },
    };
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, variant: 'secondary' as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  if (projectsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg">טוען פרויקטים...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (projectsError) {
    console.error('Projects error:', projectsError);
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">שגיאה בטעינת הפרויקטים</h2>
              <p className="text-gray-600 mb-4">לא הצלחנו לטעון את הפרויקטים שלך</p>
              <Button onClick={() => refetchProjects()}>נסה שוב</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Home className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">דשבורד דייר</h1>
                <p className="text-gray-600">שלום, {profile?.full_name || user?.email}</p>
              </div>
            </div>
            <Button variant="outline" onClick={signOut}>
              יציאה
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">פרויקטים פעילים</CardTitle>
              <Building2 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{projects?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">בקשות שירות פתוחות</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Object.values(serviceRequestCounts || {}).reduce((total, counts) => total + counts.pending + counts.inProgress, 0)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">בקשות שירות הושלמו</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Object.values(serviceRequestCounts || {}).reduce((total, counts) => total + counts.completed, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Projects Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">הפרויקטים שלי</h2>
            <Button 
              onClick={() => handleDialogOpen('joinProject')}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              הצטרף לפרויקט
            </Button>
          </div>

          {!projects || projects.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">אין פרויקטים משויכים</h3>
                <p className="text-gray-600 mb-6">עדיין לא שויכת לאף פרויקט. צור קשר עם הקבלן שלך לקבלת קוד גישה.</p>
                <Button onClick={() => handleDialogOpen('joinProject')}>
                  הצטרף לפרויקט
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {projects.map((projectTenant) => {
                const project = projectTenant.project;
                if (!project) return null;

                const requestCounts = serviceRequestCounts?.[project.id] || { total: 0, pending: 0, inProgress: 0, completed: 0 };

                return (
                  <Card key={project.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{project.name}</CardTitle>
                          <CardDescription className="flex items-center gap-2 mb-2">
                            <Home className="h-4 w-4" />
                            {project.address}
                          </CardDescription>
                          {projectTenant.unit_number && (
                            <CardDescription className="flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              יחידה: {projectTenant.unit_number}
                            </CardDescription>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          {getStatusBadge(project.status)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {project.description && (
                          <p className="text-sm text-gray-600">{project.description}</p>
                        )}
                        
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          נוצר: {new Date(project.created_at).toLocaleDateString('he-IL')}
                        </div>

                        {project.contractor && (
                          <div className="text-sm text-gray-600">
                            <div className="font-medium">קבלן: {project.contractor.full_name}</div>
                            <div>דוא"ל: {project.contractor.email}</div>
                            {project.contractor.phone && (
                              <div>טלפון: {project.contractor.phone}</div>
                            )}
                          </div>
                        )}

                        {requestCounts.total > 0 && (
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <div className="text-sm font-medium mb-2">בקשות שירות:</div>
                            <div className="grid grid-cols-3 gap-2 text-xs">
                              <div className="text-center">
                                <div className="font-medium text-orange-600">{requestCounts.pending}</div>
                                <div>ממתינות</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium text-blue-600">{requestCounts.inProgress}</div>
                                <div>בטיפול</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium text-green-600">{requestCounts.completed}</div>
                                <div>הושלמו</div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleDialogOpen('serviceRequest', project.id)}
                            className="flex-1 flex items-center gap-1"
                          >
                            <Wrench className="h-3 w-3" />
                            בקשת שירות
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDialogOpen('viewRequests', project.id)}
                            className="flex-1 flex items-center gap-1"
                          >
                            <FileText className="h-3 w-3" />
                            הבקשות שלי
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDialogOpen('announcements', project.id)}
                            className="flex-1 flex items-center gap-1"
                          >
                            <MessageSquare className="h-3 w-3" />
                            הודעות
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      {activeDialog === 'joinProject' && (
        <JoinProjectDialog
          open={true}
          onOpenChange={handleCloseDialog}
          onProjectJoined={handleJoinProjectSuccess}
        />
      )}

      {activeDialog === 'serviceRequest' && selectedProjectId && (
        <CreateServiceRequestDialog
          open={true}
          onOpenChange={handleCloseDialog}
          projects={projects?.map(p => p.project).filter(Boolean) || []}
          onRequestCreated={() => refetchProjects()}
        />
      )}

      {activeDialog === 'viewRequests' && selectedProjectId && (
        <ViewServiceRequestsDialog
          isOpen={true}
          onClose={handleCloseDialog}
          projectId={selectedProjectId}
        />
      )}

      {activeDialog === 'announcements' && selectedProjectId && (
        <ViewAnnouncementsDialog
          isOpen={true}
          onClose={handleCloseDialog}
          projectId={selectedProjectId}
        />
      )}
    </div>
  );
};

export default TenantDashboard;
