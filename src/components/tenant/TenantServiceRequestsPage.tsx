
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Plus, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import TenantServiceRequestDetails from "./TenantServiceRequestDetails";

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

  // Fetch service requests with enhanced category and cost information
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
          ),
          service_categories!category_id (
            id,
            name,
            icon,
            color
          )
        `)
        .eq("tenant_id", profile.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  const filteredRequests = serviceRequests?.filter(req => {
    if (activeTab === "all") return true;
    if (activeTab === "open") return ["pending", "in_progress"].includes(req.status);
    return req.status === activeTab;
  }) || [];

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
                  {filteredRequests.map((request) => (
                    <TenantServiceRequestDetails
                      key={request.id}
                      request={request}
                    />
                  ))}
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
