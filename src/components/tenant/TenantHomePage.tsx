
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Building, Calendar, MessageSquare, Wrench, Plus, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import { Link } from "react-router-dom";

const TenantHomePage = () => {
  const { profile } = useAuth();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  
  // טעינת פרטי הפרויקט של הדייר
  const { data: tenantProject, isLoading: loadingProject } = useQuery({
    queryKey: ["tenant-project", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;

      const { data, error } = await supabase
        .from("project_tenants")
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            id,
            name,
            address,
            created_at,
            contractor:contractor_id (
              id,
              full_name,
              email,
              phone
            )
          )
        `)
        .eq("tenant_id", profile.id)
        .single();

      if (error) {
        console.error("Error fetching tenant project:", error);
        return null;
      }
      
      return data;
    },
    enabled: !!profile?.id,
  });

  // טעינת הודעות אחרונות
  const { data: recentAnnouncements } = useQuery({
    queryKey: ["recent-announcements", tenantProject?.project?.id],
    queryFn: async () => {
      if (!tenantProject?.project?.id) return [];

      const { data, error } = await supabase
        .from("announcements")
        .select(`
          id,
          title,
          content,
          created_at,
          contractor:contractor_id (
            full_name
          )
        `)
        .eq("project_id", tenantProject.project.id)
        .order("created_at", { ascending: false })
        .limit(3);

      if (error) throw error;
      return data || [];
    },
    enabled: !!tenantProject?.project?.id,
  });

  // טעינת פניות שירות אחרונות
  const { data: recentRequests } = useQuery({
    queryKey: ["recent-service-requests", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from("service_requests")
        .select(`
          id,
          title,
          status,
          category,
          created_at
        `)
        .eq("tenant_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(3);

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "ממתין", color: "bg-yellow-100 text-yellow-800" };
      case "in_progress":
        return { label: "בטיפול", color: "bg-blue-100 text-blue-800" };
      case "completed":
        return { label: "הושלם", color: "bg-green-100 text-green-800" };
      default:
        return { label: status, color: "bg-gray-100 text-gray-800" };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "short",
      day: "numeric"
    }).format(date);
  };

  if (loadingProject) {
    return (
      <Layout title="דף הבית">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  if (!tenantProject) {
    return (
      <Layout title="דף הבית">
        <div className="container max-w-4xl mx-auto p-4" dir="rtl">
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <Building className="h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-medium text-right">לא נמצא פרויקט משויך</h2>
              <p className="text-muted-foreground text-right">
                נראה שאינך משויך לאף פרויקט כעת. פנה למנהל המערכת.
              </p>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  // Create a properly formatted project array for the dialog
  const projectsForDialog = tenantProject?.project ? [{
    id: tenantProject.project.id,
    name: tenantProject.project.name,
    address: tenantProject.project.address,
    created_at: tenantProject.project.created_at || '',
    updated_at: tenantProject.project.created_at || '',
    contractor_id: tenantProject.project.contractor?.id || '',
    access_code: '',
    project_code: null,
    description: null,
    start_date: null,
    end_date: null,
    status: 'active' as const
  }] : [];

  return (
    <Layout title="דף הבית">
      <div className="container max-w-6xl mx-auto p-4" dir="rtl">
        {/* כותרת ברוכים הבאים */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-right mb-2">
            שלום, {profile?.full_name?.split(' ')[0] || 'דייר יקר'}
          </h1>
          <p className="text-lg text-muted-foreground text-right">
            שומרים עליך מחובר לפרויקט - כל מה שאתה צריך נמצא כאן
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* עמודה ראשית */}
          <div className="lg:col-span-2 space-y-6">
            {/* פרטי הפרויקט */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-right">
                  <Building className="h-5 w-5" />
                  פרטי הפרויקט
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg text-right">{tenantProject.project?.name}</h3>
                  <p className="text-muted-foreground text-right">{tenantProject.project?.address}</p>
                  {tenantProject.unit_number && (
                    <p className="text-sm text-muted-foreground text-right">
                      דירה מס׳ {tenantProject.unit_number}
                    </p>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-right">
                    <User className="h-4 w-4" />
                    <span className="font-medium">קבלן:</span>
                    <span>{tenantProject.project?.contractor?.full_name}</span>
                  </div>
                  
                  {tenantProject.project?.contractor?.phone && (
                    <div className="flex items-center gap-2 text-right">
                      <Phone className="h-4 w-4" />
                      <span className="font-medium">טלפון שירות:</span>
                      <span dir="ltr">{tenantProject.project?.contractor.phone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-right">
                    <Calendar className="h-4 w-4" />
                    <span className="font-medium">הצטרפת:</span>
                    <span>{formatDate(tenantProject.joined_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* פניות שירות אחרונות */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2 text-right">
                    <Wrench className="h-5 w-5" />
                    פניות שירות אחרונות
                  </CardTitle>
                  <Button 
                    onClick={() => setShowCreateRequest(true)}
                    size="sm"
                  >
                    <Plus className="h-4 w-4 ml-2" />
                    צור פנייה חדשה
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {(!recentRequests || recentRequests.length === 0) ? (
                  <div className="text-center py-8">
                    <Wrench className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-right">אין פניות שירות עדיין</p>
                    <Button 
                      onClick={() => setShowCreateRequest(true)}
                      className="mt-4"
                      variant="outline"
                    >
                      <Plus className="h-4 w-4 ml-2" />
                      צור פנייה ראשונה
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentRequests.map((request) => {
                      const statusInfo = getStatusInfo(request.status);
                      return (
                        <div key={request.id} className="flex justify-between items-center p-3 border rounded-lg">
                          <div className="text-right">
                            <h4 className="font-medium text-right">{request.title}</h4>
                            <p className="text-sm text-muted-foreground text-right">
                              {formatDate(request.created_at)}
                            </p>
                          </div>
                          <Badge className={statusInfo.color}>
                            {statusInfo.label}
                          </Badge>
                        </div>
                      );
                    })}
                    <div className="pt-2">
                      <Link to="/tenant/service-requests">
                        <Button variant="outline" className="w-full">
                          צפה בכל הפניות
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* עמודה צדדית */}
          <div className="space-y-6">
            {/* הודעות אחרונות */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-right">
                  <MessageSquare className="h-5 w-5" />
                  הודעות אחרונות
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(!recentAnnouncements || recentAnnouncements.length === 0) ? (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-right">אין הודעות חדשות</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentAnnouncements.map((announcement) => (
                      <div key={announcement.id} className="border-r-4 border-blue-500 pr-4">
                        <h4 className="font-medium text-right mb-1">{announcement.title}</h4>
                        <p className="text-sm text-muted-foreground text-right line-clamp-2">
                          {announcement.content}
                        </p>
                        <p className="text-xs text-muted-foreground text-right mt-2">
                          {formatDate(announcement.created_at)}
                        </p>
                      </div>
                    ))}
                    <Link to="/tenant/announcements">
                      <Button variant="outline" className="w-full">
                        לצפייה בכל ההודעות
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* פעולות מהירות */}
            <Card>
              <CardHeader>
                <CardTitle className="text-right">פעולות מהירות</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => setShowCreateRequest(true)}
                  className="w-full"
                  variant="default"
                >
                  <Plus className="h-4 w-4 ml-2" />
                  פנייה חדשה
                </Button>
                <Link to="/tenant/announcements">
                  <Button variant="outline" className="w-full">
                    <MessageSquare className="h-4 w-4 ml-2" />
                    כל ההודעות
                  </Button>
                </Link>
                <Link to="/tenant/service-requests">
                  <Button variant="outline" className="w-full">
                    <Wrench className="h-4 w-4 ml-2" />
                    כל הפניות
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* דיאלוג יצירת פנייה */}
        <CreateServiceRequestDialog
          open={showCreateRequest}
          onOpenChange={setShowCreateRequest}
          projects={projectsForDialog}
          onRequestCreated={() => {
            setShowCreateRequest(false);
            toast.success("הפנייה נוצרה בהצלחה!");
          }}
        />
      </div>
    </Layout>
  );
};

export default TenantHomePage;
