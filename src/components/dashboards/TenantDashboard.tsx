
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import { ViewServiceRequestsDialog } from "@/components/dialogs/ViewServiceRequestsDialog";
import { ViewAnnouncementsDialog } from "@/components/dialogs/ViewAnnouncementsDialog";
import JoinProjectDialog from "@/components/dialogs/JoinProjectDialog";
import { Building, FileText, MessageSquare, Wrench, Plus } from "lucide-react";
import { toast } from "sonner";

export function TenantDashboard() {
  const { profile } = useAuth();
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>();

  // הוספת לוגים לבדיקת תהליך הטעינה
  console.log("TenantDashboard rendering, profile:", profile);

  // טעינת פרויקטים משויכים לדייר
  const { data: tenantProjects, isLoading, error, refetch } = useQuery({
    queryKey: ["tenant-projects", profile?.id],
    queryFn: async () => {
      if (!profile?.id) {
        console.log('No profile ID available');
        return [];
      }

      console.log('Fetching projects for tenant:', profile.id);

      const { data, error } = await supabase
        .from("project_tenants")
        .select(`
          unit_number,
          project:project_id (
            id,
            name,
            address,
            contractor_id,
            status,
            access_code,
            created_at,
            updated_at,
            description,
            start_date,
            end_date,
            project_code,
            contractor:contractor_id (
              id,
              email,
              full_name
            )
          )
        `)
        .eq("tenant_id", profile.id);

      if (error) {
        console.error("Error fetching tenant projects:", error);
        toast.error("שגיאה בטעינת הפרויקטים");
        throw error;
      }

      console.log('Tenant projects data:', data);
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
  const openRequestsByProject = openServiceRequests?.reduce((acc, request) => {
    acc[request.project_id] = (acc[request.project_id] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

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
    ? tenantProjects?.find(tp => tp.project?.id === selectedProjectId)?.project
    : undefined;

  // מצב טעינה
  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto p-4">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  // מצב שגיאה
  if (error) {
    return (
      <div className="container max-w-4xl mx-auto p-4" dir="rtl">
        <Card className="p-8 text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="text-red-500 p-2 rounded-full bg-red-100">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            </div>
            <h2 className="text-xl font-medium">שגיאה בטעינת הנתונים</h2>
            <p className="text-muted-foreground mb-4">
              התרחשה שגיאה בטעינת הפרויקטים. אנא נסה שוב מאוחר יותר.
            </p>
            <Button onClick={() => window.location.reload()}>נסה שוב</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto p-4" dir="rtl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">שלום {profile?.full_name || 'דייר/ת יקר/ה'}</h1>
        <Button
          onClick={() => handleDialogOpen("joinProject")}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          הצטרף לפרויקט
        </Button>
      </div>

      {tenantProjects?.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <Building className="h-12 w-12 text-muted-foreground" />
            <h2 className="text-xl font-medium">לא נמצאו פרויקטים משויכים</h2>
            <p className="text-muted-foreground mb-4">
              אינך משויך/ת לאף פרויקט כעת. אנא צור/י קשר עם הקבלן או איש התחזוקה לקבלת קוד גישה.
            </p>
            <Button
              onClick={() => handleDialogOpen("joinProject")}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              הצטרף לפרויקט עכשיו
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {tenantProjects?.map((tp) => {
            if (!tp.project) return null;
            
            return (
              <Card key={tp.project.id} className="p-5">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">{tp.project.name}</h2>
                    <p className="text-muted-foreground">{tp.project.address}</p>
                    {tp.unit_number && (
                      <p className="text-sm mt-1">דירה מס׳: {tp.unit_number}</p>
                    )}
                    {tp.project.contractor && (
                      <p className="text-sm text-muted-foreground mt-1">
                        קבלן: {tp.project.contractor.full_name || tp.project.contractor.email}
                      </p>
                    )}
                  </div>

                  {openRequestsByProject[tp.project.id] > 0 && (
                    <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                      {openRequestsByProject[tp.project.id]} פניות פתוחות
                    </div>
                  )}
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleDialogOpen("serviceRequest", tp.project.id)}
                    className="flex items-center gap-2"
                  >
                    <Wrench className="h-4 w-4" />
                    פנייה חדשה
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => handleDialogOpen("viewRequests", tp.project.id)}
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    הפניות שלי
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => handleDialogOpen("announcements", tp.project.id)}
                    className="flex items-center gap-2"
                  >
                    <MessageSquare className="h-4 w-4" />
                    הודעות מהקבלן
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* דיאלוגים */}
      {activeDialog === "serviceRequest" && selectedProject && (
        <CreateServiceRequestDialog
          open={true}
          onOpenChange={() => handleCloseDialog()}
          projects={[selectedProject]}
          onRequestCreated={() => {
            handleCloseDialog();
            // Optionally refresh the data
          }}
        />
      )}

      {activeDialog === "viewRequests" && selectedProjectId && (
        <ViewServiceRequestsDialog
          isOpen={true}
          onClose={() => handleCloseDialog()}
          projectId={selectedProjectId}
        />
      )}

      {activeDialog === "announcements" && selectedProjectId && (
        <ViewAnnouncementsDialog
          isOpen={true}
          onClose={() => handleCloseDialog()}
          projectId={selectedProjectId}
        />
      )}

      {activeDialog === "joinProject" && (
        <JoinProjectDialog
          open={true}
          onOpenChange={() => handleCloseDialog()}
          onProjectJoined={() => {
            handleCloseDialog();
            refetch(); // רענון רשימת הפרויקטים
          }}
        />
      )}
    </div>
  );
}

export default TenantDashboard;
