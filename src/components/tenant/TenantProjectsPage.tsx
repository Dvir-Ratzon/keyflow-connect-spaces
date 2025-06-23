
// Tenant projects page - shows all projects the tenant is part of
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building, MapPin, Calendar, Plus } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useState } from "react";
import JoinProjectDialog from "@/components/dialogs/JoinProjectDialog";

const TenantProjectsPage = () => {
  const { profile } = useAuth();
  const [showJoinProject, setShowJoinProject] = useState(false);

  const { data: tenantProjects, isLoading, refetch } = useQuery({
    queryKey: ["tenant-projects", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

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
            created_at,
            contractor:contractor_id (
              id,
              full_name,
              email
            )
          )
        `)
        .eq("tenant_id", profile.id);

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">פעיל</Badge>;
      case 'planning':
        return <Badge variant="secondary">בתכנון</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">הושלם</Badge>;
      case 'paused':
        return <Badge variant="outline">מושהה</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Layout title="הפרויקטים שלי">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="הפרויקטים שלי">
      <div className="container max-w-4xl mx-auto p-4" dir="rtl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">הפרויקטים שלי</h1>
          <Button onClick={() => setShowJoinProject(true)}>
            <Plus className="h-4 w-4 ml-2" />
            הצטרף לפרויקט
          </Button>
        </div>

        {(!tenantProjects || tenantProjects.length === 0) ? (
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <Building className="h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-medium">לא נמצאו פרויקטים</h2>
              <p className="text-muted-foreground mb-4">
                אינך משויך/ת לאף פרויקט כעת. לחץ על "הצטרף לפרויקט" והזן קוד גישה שקיבלת מהקבלן.
              </p>
              <Button onClick={() => setShowJoinProject(true)}>
                <Plus className="h-4 w-4 ml-2" />
                הצטרף לפרויקט
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4">
            {tenantProjects.map((tp: any) => (
              <Card key={tp.project?.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="text-right">
                      <CardTitle className="text-lg">{tp.project?.name}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                        <MapPin className="h-4 w-4" />
                        <span>{tp.project?.address}</span>
                      </div>
                    </div>
                    {getStatusBadge(tp.project?.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    {tp.unit_number && (
                      <p><span className="font-medium">דירה מס׳:</span> {tp.unit_number}</p>
                    )}
                    {tp.project?.contractor && (
                      <p><span className="font-medium">קבלן:</span> {tp.project.contractor.full_name}</p>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>הצטרפת: {formatDate(tp.joined_at)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <JoinProjectDialog
          open={showJoinProject}
          onOpenChange={setShowJoinProject}
          onProjectJoined={() => {
            refetch();
            setShowJoinProject(false);
          }}
        />
      </div>
    </Layout>
  );
};

export default TenantProjectsPage;
