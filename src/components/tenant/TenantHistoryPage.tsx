
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, FileText } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

const TenantHistoryPage = () => {
  const { profile } = useAuth();

  // Fetch completed service requests
  const { data: completedRequests, isLoading } = useQuery({
    queryKey: ["tenant-history", profile?.id],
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
        <h1 className="text-2xl font-bold mb-6">היסטוריית פניות שירות</h1>

        {(!completedRequests || completedRequests.length === 0) ? (
          <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center gap-4">
              <FileText className="h-12 w-12 text-muted-foreground" />
              <h2 className="text-xl font-medium">אין היסטוריה</h2>
              <p className="text-muted-foreground">
                עדיין לא השלמת אף פנייה. פניות שהושלמו יופיעו כאן.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {completedRequests.map((request: any) => (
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
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>נוצר: {formatDate(request.created_at)}</span>
                      </div>
                      {request.completed_at && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>הושלם: {formatDate(request.completed_at)}</span>
                        </div>
                      )}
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
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TenantHistoryPage;
