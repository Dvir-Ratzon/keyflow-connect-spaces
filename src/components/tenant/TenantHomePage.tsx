
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Building, Calendar, MessageSquare, Wrench, Plus, Phone, User, Home, FileText } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import { Link } from "react-router-dom";

const TenantHomePage = () => {
  const { profile } = useAuth();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  
  console.log('TenantHomePage - Current profile:', profile);
  console.log('TenantHomePage - Profile ID:', profile?.id);
  console.log('TenantHomePage - Profile role:', profile?.role);
  
  // טעינת פרטי הפרויקט של הדייר
  const { data: tenantProject, isLoading: loadingProject, error: projectError } = useQuery({
    queryKey: ["tenant-project", profile?.id],
    queryFn: async () => {
      if (!profile?.id) {
        console.log('TenantHomePage - No profile ID available');
        return null;
      }

      console.log('TenantHomePage - Fetching project for tenant ID:', profile.id);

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

      console.log('TenantHomePage - Query result:', { data, error });

      if (error) {
        console.error("Error fetching tenant project:", error);
        // If no single record found, try to get the first available
        if (error.code === 'PGRST116') {
          console.log('TenantHomePage - No single record found, trying to get first available');
          
          const { data: multipleData, error: multipleError } = await supabase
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
            .limit(1);

          console.log('TenantHomePage - Multiple query result:', { multipleData, multipleError });
          
          if (multipleError) {
            throw multipleError;
          }
          
          return multipleData && multipleData.length > 0 ? multipleData[0] : null;
        }
        throw error;
      }
      
      return data;
    },
    enabled: !!profile?.id,
  });

  console.log('TenantHomePage - Final tenantProject:', tenantProject);
  console.log('TenantHomePage - Loading state:', loadingProject);
  console.log('TenantHomePage - Error state:', projectError);

  // טעינת הודעות אחרונות
  const { data: recentAnnouncements } = useQuery({
    queryKey: ["recent-announcements", tenantProject?.project?.id],
    queryFn: async () => {
      if (!tenantProject?.project?.id) {
        console.log('TenantHomePage - No project ID for announcements');
        return [];
      }

      console.log('TenantHomePage - Fetching announcements for project:', tenantProject.project.id);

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

      if (error) {
        console.error('TenantHomePage - Error fetching announcements:', error);
        throw error;
      }
      
      console.log('TenantHomePage - Announcements:', data);
      return data || [];
    },
    enabled: !!tenantProject?.project?.id,
  });

  // טעינת פניות שירות אחרונות
  const { data: recentRequests } = useQuery({
    queryKey: ["recent-service-requests", profile?.id],
    queryFn: async () => {
      if (!profile?.id) {
        console.log('TenantHomePage - No profile ID for service requests');
        return [];
      }

      console.log('TenantHomePage - Fetching service requests for tenant:', profile.id);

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

      if (error) {
        console.error('TenantHomePage - Error fetching service requests:', error);
        throw error;
      }
      
      console.log('TenantHomePage - Service requests:', data);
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
    console.log('TenantHomePage - Showing loading spinner');
    return (
      <Layout title="דף הבית">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  // Show error state if there was an error fetching project data
  if (projectError) {
    console.log('TenantHomePage - Showing error state:', projectError);
    return (
      <Layout title="דף הבית">
        <div className="container max-w-4xl mx-auto p-4" dir="rtl">
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <Building className="h-12 w-12 text-red-500" />
              <h2 className="text-xl font-medium text-right">שגיאה בטעינת נתוני הפרויקט</h2>
              <p className="text-muted-foreground text-right">
                אירעה שגיאה בעת טעינת פרטי הפרויקט. אנא נסה לרענן את הדף.
              </p>
              <Button onClick={() => window.location.reload()}>
                רענן דף
              </Button>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  if (!tenantProject) {
    console.log('TenantHomePage - No tenant project found, showing no project state');
    return (
      <Layout title="דף הבית">
        <div className="container max-w-4xl mx-auto p-4" dir="rtl">
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <Building className="h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-medium text-right">לא נמצא פרויקט משויך</h2>
              <p className="text-muted-foreground text-right">
                נראה שאינך משויך לאף פרויקט כעת. פנה למנהל המערכת או השתמש בקוד גישה שקיבלת מהקבלן.
              </p>
              <div className="mt-4">
                <p className="text-sm text-gray-500 mb-2">
                  פרטי חשבון: {profile?.email}
                </p>
                <p className="text-sm text-gray-500">
                  תפקיד: {profile?.role}
                </p>
              </div>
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

  console.log('TenantHomePage - Rendering main dashboard with project:', tenantProject.project?.name);

  return (
    <Layout title="דף הבית">
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="container max-w-7xl mx-auto p-4 md:p-8">
          {/* כותרת ברוכים הבאים */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              שלום, {profile?.full_name?.split(' ')[0] || 'דייר יקר'} 👋
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              שומרים עליך מחובר לפרויקט - כל מה שאתה צריך נמצא כאן 🧭
            </p>
          </div>

          {/* רשת הכרטיסים הראשית */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* הודעות אחרונות - שמאל עליון */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-right text-xl">
                  <MessageSquare className="h-6 w-6 text-blue-600" />
                  הודעות אחרונות
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(!recentAnnouncements || recentAnnouncements.length === 0) ? (
                  <div className="text-center py-12">
                    <MessageSquare className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 text-lg">אין הודעות חדשות</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentAnnouncements.map((announcement) => (
                      <div key={announcement.id} className="border-r-4 border-blue-500 pr-4 py-2">
                        <h4 className="font-semibold text-right mb-1 text-gray-900">{announcement.title}</h4>
                        <p className="text-sm text-gray-600 text-right line-clamp-2 mb-2">
                          {announcement.content}
                        </p>
                        <p className="text-xs text-gray-400 text-right">
                          {formatDate(announcement.created_at)}
                        </p>
                      </div>
                    ))}
                    <div className="pt-4 border-t">
                      <Link to="/tenant/announcements">
                        <Button variant="outline" className="w-full">
                          <MessageSquare className="h-4 w-4 ml-2" />
                          לצפייה בכל ההודעות
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* פרטי הפרויקט - ימין עליון */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-right text-xl">
                  <Building className="h-6 w-6 text-green-600" />
                  פרטי הפרויקט
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-bold text-xl text-right text-gray-900 mb-2">{tenantProject.project?.name}</h3>
                  <p className="text-gray-600 text-right mb-2">{tenantProject.project?.address}</p>
                  {tenantProject.unit_number && (
                    <p className="text-sm text-gray-500 text-right">
                      דירה מס׳ {tenantProject.unit_number}
                    </p>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-right">
                    <User className="h-5 w-5 text-gray-400" />
                    <span className="font-medium text-gray-700">קבלן:</span>
                    <span className="text-gray-900">{tenantProject.project?.contractor?.full_name}</span>
                  </div>
                  
                  {tenantProject.project?.contractor?.phone && (
                    <div className="flex items-center gap-3 text-right">
                      <Phone className="h-5 w-5 text-gray-400" />
                      <span className="font-medium text-gray-700">טלפון שירות:</span>
                      <span dir="ltr" className="text-gray-900">{tenantProject.project?.contractor.phone}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3 text-right">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <span className="font-medium text-gray-700">הצטרפת:</span>
                    <span className="text-gray-900">{formatDate(tenantProject.joined_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* פעולות מהירות - שמאל תחתון */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-right text-xl">
                  <Wrench className="h-6 w-6 text-purple-600" />
                  פעולות מהירות
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => setShowCreateRequest(true)}
                  className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-5 w-5 ml-2" />
                  פנייה חדשה
                </Button>
                
                <Link to="/tenant/announcements" className="block">
                  <Button variant="outline" className="w-full h-12 text-lg">
                    <MessageSquare className="h-5 w-5 ml-2" />
                    כל ההודעות
                  </Button>
                </Link>
                
                <Link to="/tenant/service-requests" className="block">
                  <Button variant="outline" className="w-full h-12 text-lg">
                    <FileText className="h-5 w-5 ml-2" />
                    כל הפניות
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* פניות שירות אחרונות - ימין תחתון */}
            <Card className="shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-right text-xl">
                  <Wrench className="h-6 w-6 text-orange-600" />
                  פניות שירות אחרונות
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(!recentRequests || recentRequests.length === 0) ? (
                  <div className="text-center py-12">
                    <Wrench className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500 text-lg mb-4">אין פניות שירות עדיין</p>
                    <Button 
                      onClick={() => setShowCreateRequest(true)}
                      variant="outline"
                      className="bg-blue-50 hover:bg-blue-100 border-blue-200"
                    >
                      <Plus className="h-4 w-4 ml-2" />
                      צור פנייה ראשונה
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentRequests.map((request) => {
                      const statusInfo = getStatusInfo(request.status);
                      return (
                        <div key={request.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="text-right flex-1">
                            <h4 className="font-semibold text-right text-gray-900 mb-1">{request.title}</h4>
                            <p className="text-sm text-gray-500 text-right">
                              {formatDate(request.created_at)}
                            </p>
                          </div>
                          <Badge className={`${statusInfo.color} mr-4`}>
                            {statusInfo.label}
                          </Badge>
                        </div>
                      );
                    })}
                    <div className="pt-4 border-t">
                      <Link to="/tenant/service-requests">
                        <Button variant="outline" className="w-full">
                          <FileText className="h-4 w-4 ml-2" />
                          צפה בכל הפניות
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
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
