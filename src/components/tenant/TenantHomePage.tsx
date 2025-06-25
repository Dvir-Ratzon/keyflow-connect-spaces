
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building, Calendar, MessageSquare, Wrench, Plus, Phone, User, Home, 
  FileText, Clock, CheckCircle, AlertTriangle, Users, Bell, Settings
} from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import CreateServiceRequestDialog from "@/components/dialogs/CreateServiceRequestDialog";
import { Link } from "react-router-dom";
import { getStatusInfo, formatDate } from "@/lib/serviceRequestUtils";

const TenantHomePage = () => {
  const { profile } = useAuth();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  
  console.log('TenantHomePage - Current profile:', profile);
  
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

  const { data: recentAnnouncements } = useQuery({
    queryKey: ["recent-announcements", tenantProject?.project?.id],
    queryFn: async () => {
      if (!tenantProject?.project?.id) {
        return [];
      }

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
      
      return data || [];
    },
    enabled: !!tenantProject?.project?.id,
  });

  const { data: recentRequests } = useQuery({
    queryKey: ["recent-service-requests", profile?.id],
    queryFn: async () => {
      if (!profile?.id) {
        return [];
      }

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
      
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // חישוב סטטיסטיקות
  const stats = {
    activeRequests: recentRequests?.filter(req => req.status === 'pending' || req.status === 'in_progress').length || 0,
    completedRequests: recentRequests?.filter(req => req.status === 'completed').length || 0,
    waitingRequests: recentRequests?.filter(req => req.status === 'pending').length || 0,
    totalRequests: recentRequests?.length || 0
  };

  if (loadingProject) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  if (projectError) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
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
    );
  }

  if (!tenantProject) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <Card className="p-8 text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <Building className="h-12 w-12 text-muted-foreground" />
            <h2 className="text-xl font-medium text-right">לא נמצא פרויקט משויך</h2>
            <p className="text-muted-foreground text-right">
              נראה שאינך משויך לאף פרויקט כעת. פנה למנהל המערכת או השתמש בקוד גישה שקיבלת מהקבלן.
            </p>
          </div>
        </Card>
      </div>
    );
  }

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
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* כותרת ברוכים הבאים ופעולות מהירות */}
        <div className="flex justify-between items-center mb-8">
          <div className="text-right">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              שלום, {profile?.full_name?.split(' ')[0] || 'דייר יקר'}!
            </h1>
            <p className="text-gray-600">
              ברוך הבא לפלטפורמת ניהול הדיירים שלך
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => setShowCreateRequest(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="h-4 w-4 ml-2" />
              הודעה חדשה
            </Button>
            <Button variant="outline">
              כל הפרויקטים
            </Button>
          </div>
        </div>

        {/* כרטיסיות סטטיסטיקה */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">דיירים פעילים</p>
                  <p className="text-3xl font-bold text-purple-600">45</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">בקשות שהושלמו</p>
                  <p className="text-3xl font-bold text-green-600">133</p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">בקשות ממתינות</p>
                  <p className="text-3xl font-bold text-orange-600">23</p>
                </div>
                <div className="bg-orange-100 p-3 rounded-full">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">סה"כ בקשות</p>
                  <p className="text-3xl font-bold text-blue-600">156</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* תוכן ראשי - שתי עמודות */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* פעילות אחרונה */}
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-right text-xl font-semibold flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-600" />
                פעילות אחרונה
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border-r-4 border-green-500">
                <div className="bg-green-100 p-2 rounded-full">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1 text-right">
                  <h4 className="font-medium text-gray-900">תזמונה עבודת חוזקה למחר</h4>
                  <p className="text-sm text-gray-600 mt-1">לפני שעתיים</p>
                </div>
                <Badge className="bg-green-100 text-green-800 text-xs">דחוף</Badge>
              </div>

              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border-r-4 border-blue-500">
                <div className="bg-blue-100 p-2 rounded-full">
                  <Wrench className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1 text-right">
                  <h4 className="font-medium text-gray-900">צינור סתום בקשה - דירה 12</h4>
                  <p className="text-sm text-gray-600 mt-1">לפני 3 שעות</p>
                </div>
                <Badge className="bg-blue-100 text-blue-800 text-xs">אחוזי</Badge>
              </div>

              <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-lg border-r-4 border-orange-500">
                <div className="bg-orange-100 p-2 rounded-full">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                </div>
                <div className="flex-1 text-right">
                  <h4 className="font-medium text-gray-900">נשלח הודעה כללית לדיירים מגדל דניה הירוקה</h4>
                  <p className="text-sm text-gray-600 mt-1">לפני יומיים</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full">
                  <Clock className="h-4 w-4 ml-2" />
                  צפה בכל הפעילות
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* פעולות מהירות */}
          <Card className="shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-right text-xl font-semibold">פעולות מהירות</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  className="h-20 flex flex-col gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => setShowCreateRequest(true)}
                >
                  <MessageSquare className="h-5 w-5" />
                  <span className="text-sm">שליחת הודעה לדיירים</span>
                </Button>

                <Button 
                  variant="outline"
                  className="h-20 flex flex-col gap-2 border-purple-200 hover:bg-purple-50 text-purple-700"
                >
                  <Wrench className="h-5 w-5" />
                  <span className="text-sm">צור פרויקט חדש</span>
                </Button>

                <Button 
                  variant="outline"
                  className="h-20 flex flex-col gap-2 border-green-200 hover:bg-green-50 text-green-700"
                >
                  <FileText className="h-5 w-5" />
                  <span className="text-sm">טיפול בקריאות שירות</span>
                </Button>

                <Button 
                  variant="outline"
                  className="h-20 flex flex-col gap-2 border-orange-200 hover:bg-orange-50 text-orange-700"
                >
                  <Settings className="h-5 w-5" />
                  <span className="text-sm">צפייה בדוחות</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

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
  );
};

export default TenantHomePage;
