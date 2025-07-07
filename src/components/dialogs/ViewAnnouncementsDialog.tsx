
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Calendar, Paperclip, User, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AttachmentsList from "@/components/shared/AttachmentsList";

interface ViewAnnouncementsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export function ViewAnnouncementsDialog({ isOpen, onClose, projectId }: ViewAnnouncementsDialogProps) {
  // שאילתא להודעות לפי פרויקט - עם שיטה משופרת לקבלת שמות דיירים
  const { data: announcements, isLoading } = useQuery({
    queryKey: ["project-announcements", projectId],
    queryFn: async () => {
      if (!projectId) return [];

      // First, get announcements with contractor info
      const { data: announcementsData, error: announcementsError } = await supabase
        .from("announcements")
        .select(`
          *,
          contractor:profiles!announcements_contractor_id_fkey(
            full_name
          )
        `)
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (announcementsError) {
        console.error("Error fetching announcements:", announcementsError);
        throw announcementsError;
      }

      if (!announcementsData || announcementsData.length === 0) {
        return [];
      }

      // Get unique tenant IDs that are not null
      const tenantIds = Array.from(new Set(
        announcementsData
          .map(a => a.target_tenant_id)
          .filter(id => id !== null)
      )) as string[];

      // Fetch tenant data if there are any specific targets
      let tenantsMap: Record<string, { id: string; full_name: string }> = {};
      if (tenantIds.length > 0) {
        const { data: tenantsData, error: tenantsError } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', tenantIds);

        if (tenantsError) {
          console.error('Error fetching tenant data:', tenantsError);
        } else if (tenantsData) {
          tenantsMap = tenantsData.reduce((acc, tenant) => {
            acc[tenant.id] = tenant;
            return acc;
          }, {} as Record<string, { id: string; full_name: string }>);
        }
      }

      // Combine the data
      const enrichedAnnouncements = announcementsData.map(announcement => ({
        ...announcement,
        target_tenant: announcement.target_tenant_id 
          ? tenantsMap[announcement.target_tenant_id] || null
          : null
      }));

      return enrichedAnnouncements;
    },
    enabled: !!projectId && isOpen,
  });

  // שאילתא לקבצים של כל ההודעות
  const { data: announcementFiles = {} } = useQuery({
    queryKey: ["announcement-files-batch", announcements?.map(a => a.id)],
    queryFn: async () => {
      if (!announcements || announcements.length === 0) return {};

      const announcementIds = announcements.map(a => a.id);
      const { data, error } = await supabase
        .from('announcement_files')
        .select('*')
        .in('announcement_id', announcementIds);

      if (error) {
        console.error('Error fetching announcement files:', error);
        return {};
      }

      const filesByAnnouncement: Record<string, any[]> = {};
      data?.forEach(file => {
        if (!filesByAnnouncement[file.announcement_id]) {
          filesByAnnouncement[file.announcement_id] = [];
        }
        filesByAnnouncement[file.announcement_id].push(file);
      });

      return filesByAnnouncement;
    },
    enabled: !!announcements && announcements.length > 0,
  });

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

  const getContractorName = (contractor: any) => {
    if (!contractor) return "הקבלן";
    return contractor.full_name || "הקבלן";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col" dir="rtl">
        <DialogHeader>
          <DialogTitle>הודעות מהקבלן</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Spinner />
          </div>
        ) : announcements?.length === 0 ? (
          <div className="text-center p-10 border border-dashed rounded-lg">
            <p className="text-muted-foreground">אין הודעות להצגה</p>
          </div>
        ) : (
          <ScrollArea className="h-[calc(80vh-120px)]">
            <div className="space-y-4 py-2">
              {announcements?.map((announcement) => {
                const files = announcementFiles[announcement.id] || [];
                
                return (
                  <div key={announcement.id} className="bg-card p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">{announcement.title}</h3>
                        {files.length > 0 && (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            <Paperclip className="w-3 h-3 ml-1" />
                            {files.length} קבצים
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(announcement.created_at)}</span>
                      </div>
                    </div>

                    <div className="whitespace-pre-wrap text-gray-700 mb-3">
                      {announcement.content}
                    </div>

                    {files.length > 0 && (
                      <div className="mt-4 pt-3 border-t">
                        <AttachmentsList files={files} />
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                      <div>
                        מאת: {getContractorName(announcement.contractor)}
                      </div>
                      <div className="flex items-center gap-1">
                        {announcement.target_tenant_id && announcement.target_tenant ? (
                          <>
                            <User className="h-4 w-4" />
                            <span>נשלח ל{announcement.target_tenant.full_name}</span>
                          </>
                        ) : (
                          <>
                            <Users className="h-4 w-4" />
                            <span>נשלח לכל הדיירים</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
