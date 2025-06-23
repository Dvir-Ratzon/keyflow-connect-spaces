
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, FileText, MessageSquare } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

const TenantHistoryPage = () => {
  const { profile } = useAuth();

  // Fetch completed service requests
  const { data: completedRequests, isLoading: loadingRequests } = useQuery({
    queryKey: ["tenant-completed-requests", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from("service_requests")
        .select(`
          *,
          project:project_id (
            name,
            address
          )
        `)
        .eq("tenant_id", profile.id)
        .eq("status", "completed")
        .order("completed_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Fetch all announcements (history)
  const { data: allAnnouncements, isLoading: loadingAnnouncements } = useQuery({
    queryKey: ["tenant-all-announcements", profile?.id],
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

      // Get all announcements for those projects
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

  const getCategoryName = (category: string) => {
    const categories: Record<string, string> = {
      "electricity": "חשמל",
      "plumbing": "אינסטלציה",
      "hvac": "מיזוג אוויר",
      "gas": "גז",
      "dampness": "רטיבות",
      "windows": "חלונות",
      "doors": "דלתות",
      "cleaning": "ניקיון",
      "painting": "צביעה",
      "other": "אחר"
    };
    return categories[category] || category;
  };

  const isLoading = loadingRequests || loadingAnnouncements;

  if (isLoading) {
    return (
      <Layout title="היסטוריה">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="היסטוריה">
      <div className="container max-w-4xl mx-auto p-4" dir="rtl">
        <h1 className="text-2xl font-bold mb-6">היסטוריה</h1>

        <Tabs defaultValue="requests" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="requests">פניות שהושלמו</TabsTrigger>
            <TabsTrigger value="announcements">כל ההודעות</TabsTrigger>
          </TabsList>

          <TabsContent value="requests">
            {(!completedRequests || completedRequests.length === 0) ? (
              <Card className="p-8 text-center">
                <div className="flex flex-col items-center justify-center gap-4">
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <h2 className="text-xl font-medium">אין פניות שהושלמו</h2>
                  <p className="text-muted-foreground">
                    עדיין לא השלמת אף פנייה. פניות שיושלמו יופיעו כאן.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {completedRequests.map((request) => (
                  <Card key={request.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="text-right">
                          <CardTitle className="text-lg">{request.title}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            {request.project?.name} - {request.project?.address}
                          </p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">הושלם</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="outline">
                            {getCategoryName(request.category)}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>נוצר: {formatDate(request.created_at)}</span>
                          </div>
                          {request.completed_at && (
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              <span>הושלם: {formatDate(request.completed_at)}</span>
                            </div>
                          )}
                        </div>

                        <div className="bg-muted p-3 rounded-lg">
                          <p className="text-sm whitespace-pre-wrap">
                            {request.description || "ללא תיאור"}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="announcements">
            {(!allAnnouncements || allAnnouncements.length === 0) ? (
              <Card className="p-8 text-center">
                <div className="flex flex-col items-center justify-center gap-4">
                  <MessageSquare className="h-12 w-12 text-muted-foreground" />
                  <h2 className="text-xl font-medium">אין הודעות</h2>
                  <p className="text-muted-foreground">
                    עדיין לא התקבלו הודעות מהקבלנים שלך.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {allAnnouncements.map((announcement: any) => (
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
                        <Badge variant="outline">הודעה</Badge>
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
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default TenantHistoryPage;
