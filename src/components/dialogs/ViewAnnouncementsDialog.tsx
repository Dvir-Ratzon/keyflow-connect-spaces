
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Calendar, Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AttachmentsList from "@/components/shared/AttachmentsList";

interface ViewAnnouncementsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export function ViewAnnouncementsDialog({ isOpen, onClose, projectId }: ViewAnnouncementsDialogProps) {
  // שאילתא להודעות לפי פרויקט
  const { data: announcements, isLoading } = useQuery({
    queryKey: ["project-announcements", projectId],
    queryFn: async () => {
      if (!projectId) return [];

      const { data, error } = await supabase
        .from("announcements")
        .select(`
          *,
          contractor:profiles!announcements_contractor_id_fkey(
            full_name
          )
        `)
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching announcements:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!projectId && isOpen,
  });

  // Fetch files for each announcement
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

      // Group files by announcement_id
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

  // פונקציה להצגת שם הקבלן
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

                    <div className="mt-3 text-sm text-muted-foreground">
                      מאת: {getContractorName(announcement.contractor)}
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
