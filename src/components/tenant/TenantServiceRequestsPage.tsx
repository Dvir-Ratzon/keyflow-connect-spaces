
// Tenant service requests page - comprehensive view of all service requests
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Calendar, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";

const TenantServiceRequestsPage = () => {
  const { profile } = useAuth();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  // Fetch tenant's projects for the create dialog
  const { data: tenantProjects } = useQuery({
    queryKey: ["tenant-projects-simple", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from("project_tenants")
        .select(`
          project:project_id (
            id,
            name,
            address
          )
        `)
        .eq("tenant_id", profile.id);

      if (error) throw error;
      return data?.map((tp: any) => tp.project).filter(Boolean) || [];
    },
    enabled: !!profile?.id,
  });

  // Fetch service requests
  const { data: serviceRequests, isLoading, refetch } = useQuery({
    queryKey: ["tenant-service-requests", profile?.id],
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
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Filter requests based on active tab
  const filteredRequests = serviceRequests?.filter(req => {
    if (activeTab === "all") return true;
    if (activeTab === "open") return ["pending", "in_progress"].includes(req.status);
    return req.status === activeTab;
  }) || [];

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "בהמתנה", color: "bg-yellow-100 text-yellow-800" };
      case "in_progress":
        return { label: "בטיפול", color: "bg-blue-100 text-blue-800" };
      case "completed":
        return { label: "הושלם", color: "bg-green-100 text-green-800" };
      case "cancelled":
        return { label: "בוטל", color: "bg-red-100 text-red-800" };
      default:
        return { label: status, color: "bg-gray-100 text-gray-800" };
    }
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low": return "bg-gray-100 text-gray-800";
      case "medium": return "bg-blue-100 text-blue-800";
      case "high": return "bg-yellow-100 text-yellow-800";
      case "urgent": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityName = (priority: string) => {
    const priorities: Record<string, string> = {
      "low": "נמוכה",
      "medium": "בינונית",
      "high": "גבוהה",
      "urgent": "דחופה"
    };
    return priorities[priority] || priority;
  };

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
      <Layout title="פניות שירות">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="פניות שירות">
      <div className="container max-w-4xl mx-auto p-4" dir="rtl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">פניות שירות</h1>
          <Button 
            onClick={() => setShowCreateRequest(true)}
            disabled={!tenantProjects || tenantProjects.length === 0}
          >
            <Plus className="h-4 w-4 ml-2" />
            פנייה חדשה
          </Button>
        </div>

        {(!tenantProjects || tenantProjects.length === 0) ? (
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <AlertCircle className="h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-medium">לא ניתן ליצור פניות</h2>
              <p className="text-muted-foreground">
                עליך להיות משויך לפרויקט כדי ליצור פניות שירות. לחץ על "הפרויקטים שלי" והצטרף לפרויקט.
              </p>
            </div>
          </Card>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="all">הכל</TabsTrigger>
              <TabsTrigger value="open">פתוחות</TabsTrigger>
              <TabsTrigger value="completed">הושלמו</TabsTrigger>
              <TabsTrigger value="cancelled">בוטלו</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              {filteredRequests.length === 0 ? (
                <Card className="p-8 text-center">
                  <div className="flex flex-col items-center justify-center gap-4">
                    <AlertCircle className="h-12 w-12 text-muted-foreground" />
                    <h2 className="text-xl font-medium">אין פניות להצגה</h2>
                    <p className="text-muted-foreground mb-4">
                      לא נמצאו פניות שירות בקטגוריה זו.
                    </p>
                    {activeTab === "all" && (
                      <Button onClick={() => setShowCreateRequest(true)}>
                        <Plus className="h-4 w-4 ml-2" />
                        צור פנייה ראשונה
                      </Button>
                    )}
                  </div>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredRequests.map((request) => {
                    const statusInfo = getStatusInfo(request.status);

                    return (
                      <Card key={request.id}>
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div className="text-right">
                              <CardTitle className="text-lg">{request.title}</CardTitle>
                              <p className="text-sm text-muted-foreground mt-1">
                                {request.project?.name} - {request.project?.address}
                              </p>
                            </div>
                            <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex gap-2 flex-wrap">
                              <Badge className={getPriorityColor(request.priority)}>
                                {getPriorityName(request.priority)}
                              </Badge>
                              <Badge variant="outline">
                                {getCategoryName(request.category)}
                              </Badge>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>נוצר: {formatDate(request.created_at)}</span>
                            </div>

                            <div className="bg-muted p-3 rounded-lg">
                              <p className="text-sm whitespace-pre-wrap">
                                {request.description || "ללא תיאור"}
                              </p>
                            </div>

                            {request.image_url && (
                              <div>
                                <img 
                                  src={request.image_url} 
                                  alt="תמונת הפנייה" 
                                  className="max-w-full h-auto rounded-lg border max-h-48"
                                />
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}

        <CreateServiceRequestDialog
          open={showCreateRequest}
          onOpenChange={setShowCreateRequest}
          projects={tenantProjects || []}
          onRequestCreated={() => {
            refetch();
            setShowCreateRequest(false);
          }}
        />
      </div>
    </Layout>
  );
};

export default TenantServiceRequestsPage;
