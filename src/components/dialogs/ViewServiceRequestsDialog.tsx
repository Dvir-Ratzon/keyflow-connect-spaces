
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Calendar } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { getStatusInfo, getPriorityName, getPriorityColor, formatDateTime } from "@/lib/serviceRequestUtils";

interface ViewServiceRequestsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

// Helper function to get category display name
const getCategoryDisplayName = (category: string) => {
  const categoryMap: { [key: string]: string } = {
    'electricity': 'חשמל',
    'plumbing': 'אינסטלציה',
    'hvac': 'מיזוג אוויר',
    'gas': 'גז',
    'dampness': 'רטיבות',
    'windows': 'חלונות',
    'doors': 'דלתות',
    'cleaning': 'ניקיון',
    'painting': 'צביעה',
    'other': 'אחר'
  };
  return categoryMap[category] || category;
};

export function ViewServiceRequestsDialog({ isOpen, onClose, projectId }: ViewServiceRequestsDialogProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState("all");

  const { data: serviceRequests, isLoading } = useQuery({
    queryKey: ["tenant-service-requests", profile?.id, projectId],
    queryFn: async () => {
      if (!profile?.id || !projectId) return [];

      const { data, error } = await supabase
        .from("service_requests")
        .select(`
          *,
          projects:project_id(
            name
          )
        `)
        .eq("tenant_id", profile.id)
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching service requests:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!profile?.id && !!projectId && isOpen,
  });

  const filteredRequests = serviceRequests?.filter(req => {
    if (activeTab === "all") return true;
    if (activeTab === "open") return ["pending", "in_progress"].includes(req.status);
    return req.status === activeTab;
  }) || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col" dir="rtl">
        <DialogHeader>
          <DialogTitle>הפניות שלי</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="all">הכל</TabsTrigger>
            <TabsTrigger value="open">פתוחות</TabsTrigger>
            <TabsTrigger value="completed">הושלמו</TabsTrigger>
            <TabsTrigger value="cancelled">בוטלו</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="flex-1 overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <Spinner />
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center p-10 border border-dashed rounded-lg">
                <p className="text-muted-foreground">אין פניות שירות להצגה בקטגוריה זו</p>
              </div>
            ) : (
              <ScrollArea className="h-[calc(80vh-200px)]">
                <div className="space-y-4">
                  {filteredRequests.map((request) => {
                    const statusInfo = getStatusInfo(request.status);

                    return (
                      <div key={request.id} className="bg-card p-4 rounded-lg border">
                        <div className="flex flex-wrap gap-2 justify-between items-start">
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityColor(request.priority)}>
                              {getPriorityName(request.priority)}
                            </Badge>
                            <Badge variant="outline">
                              {getCategoryDisplayName(request.category)}
                            </Badge>
                          </div>
                          <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                        </div>

                        <div className="mt-3">
                          <h3 className="font-medium text-lg">{request.title}</h3>
                          <div className="flex items-center gap-2 text-sm mt-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>
                              <span className="font-medium">תאריך פנייה:</span> {formatDateTime(request.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4">
                          <p className="font-medium">תיאור הפנייה:</p>
                          <div className="bg-muted p-2 rounded mt-1 whitespace-pre-wrap">
                            {request.description || "ללא תיאור"}
                          </div>
                        </div>

                        {request.image_url && (
                          <div className="mt-4">
                            <p className="font-medium">תמונה:</p>
                            <img 
                              src={request.image_url} 
                              alt="תמונת הפנייה" 
                              className="mt-2 max-w-full h-auto rounded-lg border"
                              style={{ maxHeight: "200px" }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
