
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, User } from "lucide-react";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Project {
  id: string;
  name: string;
}

interface ServiceRequestsDialogProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ServiceRequestsDialog({ project, isOpen, onClose }: ServiceRequestsDialogProps) {
  const [activeTab, setActiveTab] = useState("all");
  const queryClient = useQueryClient();

  // שאילתא לפניות השירות
  const { data: serviceRequests, isLoading } = useQuery({
    queryKey: ["serviceRequests", project?.id],
    queryFn: async () => {
      if (!project?.id) return [];
      
      const { data, error } = await supabase
        .from("service_requests")
        .select(`
          *,
          tenant:profiles!service_requests_tenant_id_fkey(
            id,
            email,
            full_name
          )
        `)
        .eq("project_id", project.id)
        .order("created_at", { ascending: false });
        
      if (error) {
        console.error("Error fetching service requests:", error);
        throw error;
      }
      
      // Get unit numbers separately for each request
      const requestsWithUnits = await Promise.all(
        (data || []).map(async (request) => {
          const { data: unitData } = await supabase
            .from("project_tenants")
            .select("unit_number")
            .eq("tenant_id", request.tenant_id)
            .eq("project_id", project.id)
            .single();
          
          return {
            ...request,
            unit_number: unitData?.unit_number || null
          };
        })
      );
      
      return requestsWithUnits;
    },
    enabled: !!project?.id && isOpen,
  });

  // מוטציה לעדכון סטטוס פנייה
  const updateServiceRequestStatus = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: "pending" | "in_progress" | "completed" | "cancelled" }) => {
      const { error } = await supabase
        .from("service_requests")
        .update({ status })
        .eq("id", requestId);
        
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("סטטוס הפנייה עודכן בהצלחה");
      queryClient.invalidateQueries({ queryKey: ["serviceRequests", project?.id] });
    },
    onError: (error: any) => {
      toast.error(`שגיאה בעדכון סטטוס הפנייה: ${error.message}`);
    },
  });

  // פילטור פניות לפי הטאב הפעיל
  const filteredRequests = serviceRequests?.filter(req => {
    if (activeTab === "all") return true;
    return req.status === activeTab;
  }) || [];

  // פונקציה לשינוי סטטוס פנייה
  const handleStatusChange = (requestId: string, newStatus: "pending" | "in_progress" | "completed" | "cancelled") => {
    updateServiceRequestStatus.mutate({ requestId, status: newStatus });
  };

  // פונקציה להצגת שם דייר
  const getTenantName = (tenant: any) => {
    if (!tenant) return "לא ידוע";
    return tenant.full_name || tenant.email;
  };

  // פונקציה להצגת צבע ושם סטטוס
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

  // פונקציה להצגת שם קטגוריה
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

  // פונקציה להצגת שם עדיפות
  const getPriorityName = (priority: string) => {
    const priorities: Record<string, string> = {
      "low": "נמוכה",
      "medium": "בינונית",
      "high": "גבוהה",
      "urgent": "דחופה"
    };
    return priorities[priority] || priority;
  };

  // פונקציה לעיצוב צבע עדיפות
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low": return "bg-gray-100 text-gray-800";
      case "medium": return "bg-blue-100 text-blue-800";
      case "high": return "bg-yellow-100 text-yellow-800";
      case "urgent": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // פונקציה לפורמט תאריך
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>פניות שירות - {project?.name}</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="all">הכל</TabsTrigger>
            <TabsTrigger value="pending">בהמתנה</TabsTrigger>
            <TabsTrigger value="in_progress">בטיפול</TabsTrigger>
            <TabsTrigger value="completed">הושלם</TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab} className="flex-1 overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center p-10 border border-dashed rounded-lg">
                <p className="text-muted-foreground">אין פניות שירות להצגה בקטגוריה זו</p>
              </div>
            ) : (
              <ScrollArea className="h-[calc(80vh-200px)]">
                <div className="space-y-4">
                  {filteredRequests.map((request) => (
                    <div key={request.id} className="bg-card p-4 rounded-lg border">
                      <div className="flex justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(request.priority)}>
                            {getPriorityName(request.priority)}
                          </Badge>
                          <Badge variant="outline">
                            {getCategoryName(request.category)}
                          </Badge>
                        </div>
                        
                        <Select
                          value={request.status}
                          onValueChange={(value) => handleStatusChange(request.id, value as "pending" | "in_progress" | "completed" | "cancelled")}
                          disabled={updateServiceRequestStatus.isPending}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">בהמתנה</SelectItem>
                            <SelectItem value="in_progress">בטיפול</SelectItem>
                            <SelectItem value="completed">הושלם</SelectItem>
                            <SelectItem value="cancelled">בוטל</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="mt-3">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>
                            <span className="font-medium">דייר:</span> {getTenantName(request.tenant)}
                            {request.unit_number && 
                              ` (דירה ${request.unit_number})`
                            }
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>
                            <span className="font-medium">תאריך פנייה:</span> {formatDate(request.created_at)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <p className="font-medium">תיאור הפנייה:</p>
                        <div className="bg-muted p-2 rounded mt-1 whitespace-pre-wrap">
                          {request.description || "ללא תיאור"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
