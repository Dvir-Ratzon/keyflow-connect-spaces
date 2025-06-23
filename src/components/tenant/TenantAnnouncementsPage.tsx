
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MessageSquare, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

const TenantAnnouncementsPage = () => {
  const { profile } = useAuth();

  // Fetch announcements for tenant's projects
  const { data: announcements, isLoading } = useQuery({
    queryKey: ["tenant-announcements", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      // First get tenant's projects
      const { data: tenantProjects, error: projectsError } = await supabase
        .from("project_tenants")
        .select("project_id")
        .eq("tenant_id", profile.id);

      if (projectsError) throw projectsError;

      if (!tenantProjects || tenantProjects.length === 0) return [];

      const projectIds = tenantProjects.map(tp => tp.project_id);

      // Get announcements for those projects
      const { data, error } = await supabase
        .from("announcements")
        .select(`
          *,
          project:project_id (
            name,
            address
          ),
          contractor:contractor_id (
            full_name
          )
        `)
        .in("project_id", projectIds)
        .order("created_at", { ascending: false });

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
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  };

  if (isLoading) {
    return (
      <Layout title="הודעות">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="הודעות">
      <div className="container max-w-4xl mx-auto p-4" dir="rtl">
        <h1 className="text-2xl font-bold mb-6">הודעות מהקבלנים</h1>

        {(!announcements || announcements.length === 0) ? (
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <MessageSquare className="h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-medium">אין הודעות חדשות</h2>
              <p className="text-muted-foreground">
                כרגע אין הודעות מהקבלנים שלך. הודעות חדשות יופיעו כאן כשיהיו.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement: any) => (
              <Card key={announcement.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="text-right">
                      <CardTitle className="text-lg">{announcement.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        פרויקט: {announcement.project?.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        מאת: {announcement.contractor?.full_name}
                      </p>
                    </div>
                    <Badge variant="outline">הודעה כללית</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>פורסם: {formatDate(announcement.created_at)}</span>
                    </div>

                    <div className="bg-muted p-4 rounded-lg">
                      <p className="text-sm whitespace-pre-wrap">
                        {announcement.content}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TenantAnnouncementsPage;
