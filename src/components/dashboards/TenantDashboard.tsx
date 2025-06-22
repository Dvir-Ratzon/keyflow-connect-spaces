import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Building, FileText, MessageSquare, Wrench, Plus, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import { ViewServiceRequestsDialog } from "@/components/dialogs/ViewServiceRequestsDialog";
import { ViewAnnouncementsDialog } from "@/components/dialogs/ViewAnnouncementsDialog";
import JoinProjectDialog from "@/components/dialogs/JoinProjectDialog";
import { TenantSidebar } from "@/components/ui/tenant-sidebar";
import { cn } from "@/lib/utils";

const TenantDashboard = () => {
  const { user, profile, signOut } = useAuth();
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);
  
  // טעינת פרויקטים משויכים לדייר
  const { data: tenantProjects, isLoading, error, refetch } = useQuery({
    queryKey: ["tenant-projects", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      console.log("Fetching projects for tenant:", profile.id);
      
      const { data, error } = await supabase
        .from("project_tenants")
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            id,
            name,
            address,
            status,
            contractor_id,
            contractor:contractor_id (
              id,
              full_name,
              email
            )
          )
        `)
        .eq("tenant_id", profile.id);

      if (error) {
        console.error("Error fetching tenant projects:", error);
        throw error;
      }
      
      console.log("Tenant projects loaded:", data);
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // שאילתא לקבלת מספר פניות שירות פתוחות
  const { data: openServiceRequests } = useQuery({
    queryKey: ["open-service-requests", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from("service_requests")
        .select("id, status, project_id")
        .eq("tenant_id", profile.id)
        .in("status", ["pending", "in_progress"]);

      if (error) {
        console.error("Error fetching service requests:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!profile?.id,
  });

  // מיפוי מספר פניות פתוחות לפי פרויקט
  const openRequestsByProject = openServiceRequests?.reduce((acc: Record<string, number>, request: any) => {
    acc[request.project_id] = (acc[request.project_id] || 0) + 1;
    return acc;
  }, {}) || {};

  // פונקציה שמחליטה איזה דיאלוג להציג
  const handleDialogOpen = (dialogName: string, projectId?: string) => {
    setSelectedProjectId(projectId);
    setActiveDialog(dialogName);
  };

  // סגירת דיאלוגים
  const handleCloseDialog = () => {
    setActiveDialog(null);
    setSelectedProjectId(undefined);
  };

  // מידע על הפרויקט הנבחר
  const selectedProject = selectedProjectId
    ? tenantProjects?.find((tp: any) => tp.project?.id === selectedProjectId)?.project
    : undefined;

  // מספר דירה של הדייר בפרויקט הנבחר
  const selectedUnitNumber = selectedProjectId
    ? tenantProjects?.find((tp: any) => tp.project?.id === selectedProjectId)?.unit_number
    : undefined;

  // Convert tenantProjects to the format expected by CreateServiceRequestDialog
  const projectsForDialog = tenantProjects?.map((tp: any) => tp.project).filter(Boolean) || [];

  // מצב טעינה
  if (isLoading) {
    return (
      <div
        className={cn(
          "rounded-md flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 mx-auto border border-neutral-200 dark:border-neutral-700 overflow-hidden",
          "h-screen"
        )}
        dir="rtl"
      >
        <TenantSidebar />
        <main className="flex flex-1">
          <div className="p-2 md:p-10 rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex flex-col gap-2 flex-1 w-full h-full">
            <div className="flex justify-center items-center h-40">
              <Spinner />
            </div>
          </div>
        </main>
      </div>
    );
  }
  
  // מצב שגיאה
  if (error) {
    return (
      <div
        className={cn(
          "rounded-md flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 mx-auto border border-neutral-200 dark:border-neutral-700 overflow-hidden",
          "h-screen"
        )}
        dir="rtl"
      >
        <TenantSidebar />
        <main className="flex flex-1">
          <div className="p-2 md:p-10 rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex flex-col gap-2 flex-1 w-full h-full">
            <div className="container max-w-4xl mx-auto p-4">
              <Card className="p-8 text-center">
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="text-red-500 p-2 rounded-full bg-red-100">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-medium">שגיאה בטעינת הנתונים</h2>
                  <p className="text-muted-foreground mb-4">
                    התרחשה שגיאה בטעינת הפרויקטים. אנא נסה שוב מאוחר יותר.
                  </p>
                  <Button onClick={() => refetch()}>נסה שוב</Button>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-md flex flex-col md:flex-row bg-gray-100 dark:bg-neutral-800 w-full flex-1 mx-auto border border-neutral-200 dark:border-neutral-700 overflow-hidden",
        "h-screen"
      )}
      dir="rtl"
    >
      <TenantSidebar />
      <main className="flex flex-1">
        <div className="p-2 md:p-10 rounded-tl-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex flex-col gap-2 flex-1 w-full h-full">
          <div className="container max-w-4xl mx-auto" dir="rtl">
            <div className="mb-6">
              <h1 className="text-2xl font-bold">שלום {profile?.full_name?.split(' ')[0] || 'דייר/ת יקר/ה'}</h1>
            </div>

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl">הפרויקטים שלי</h2>
              <Button onClick={() => handleDialogOpen("joinProject")} variant="outline">
                <Plus className="h-4 w-4 ml-2" />
                הצטרף לפרויקט
              </Button>
            </div>

            {(!tenantProjects || tenantProjects.length === 0) ? (
              <Card className="p-8 text-center">
                <div className="flex flex-col items-center justify-center gap-4">
                  <Building className="h-12 w-12 text-muted-foreground" />
                  <h2 className="text-xl font-medium">לא נמצאו פרויקטים משויכים</h2>
                  <p className="text-muted-foreground mb-4">
                    אינך משויך/ת לאף פרויקט כעת. לחץ על "הצטרף לפרויקט" והזן קוד גישה שקיבלת מהקבלן.
                  </p>
                  <Button onClick={() => handleDialogOpen("joinProject")}>
                    <Plus className="h-4 w-4 ml-2" />
                    הצטרף לפרויקט
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-6">
                {tenantProjects.map((tp: any) => (
                  <Card key={tp.project?.id} className="p-5">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                      <div>
                        <h2 className="text-xl font-semibold">{tp.project?.name}</h2>
                        <p className="text-muted-foreground">{tp.project?.address}</p>
                        {tp.unit_number && (
                          <p className="text-sm mt-1">דירה מס׳: {tp.unit_number}</p>
                        )}
                        {tp.project?.contractor && (
                          <p className="text-sm text-muted-foreground mt-1">
                            קבלן: {tp.project.contractor.full_name}
                          </p>
                        )}
                      </div>

                      {openRequestsByProject[tp.project?.id] > 0 && (
                        <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                          {openRequestsByProject[tp.project?.id]} פניות פתוחות
                        </div>
                      )}
                    </div>

                    <Separator className="my-4" />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <Button
                        variant="outline"
                        onClick={() => handleDialogOpen("serviceRequest", tp.project?.id)}
                        className="flex items-center gap-2"
                      >
                        <Wrench className="h-4 w-4" />
                        פנייה חדשה
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() => handleDialogOpen("viewRequests", tp.project?.id)}
                        className="flex items-center gap-2"
                      >
                        <FileText className="h-4 w-4" />
                        הפניות שלי
                      </Button>

                      <Button
                        variant="outline"
                        onClick={() => handleDialogOpen("announcements", tp.project?.id)}
                        className="flex items-center gap-2"
                      >
                        <MessageSquare className="h-4 w-4" />
                        הודעות מהקבלן
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* דיאלוגים */}
            {activeDialog === "joinProject" && (
              <JoinProjectDialog
                open={true}
                onOpenChange={handleCloseDialog}
                onProjectJoined={() => {
                  refetch();
                  handleCloseDialog();
                }}
              />
            )}
            
            {activeDialog === "serviceRequest" && (
              <CreateServiceRequestDialog
                open={true}
                onOpenChange={handleCloseDialog}
                projects={projectsForDialog}
                onRequestCreated={() => {
                  refetch();
                  handleCloseDialog();
                }}
              />
            )}

            {activeDialog === "viewRequests" && selectedProjectId && (
              <ViewServiceRequestsDialog
                isOpen={true}
                onClose={handleCloseDialog}
                projectId={selectedProjectId}
              />
            )}

            {activeDialog === "announcements" && selectedProjectId && (
              <ViewAnnouncementsDialog
                isOpen={true}
                onClose={handleCloseDialog}
                projectId={selectedProjectId}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TenantDashboard;
