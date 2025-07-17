
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Calendar, Building2, Users, User, Paperclip, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/serviceRequestUtils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AttachmentsList from '@/components/shared/AttachmentsList';
import { dbLogger, uiLogger } from '@/utils/logger';

interface Announcement {
  id: string;
  title: string;
  content: string;
  project_id: string;
  contractor_id: string;
  target_tenant_id: string | null;
  created_at: string;
  updated_at: string;
  projects?: {
    id: string;
    name: string;
  };
  target_tenant?: {
    id: string;
    full_name: string;
  } | null;
}

interface ViewAnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  announcement: Announcement | null;
}

const ViewAnnouncementDialog: React.FC<ViewAnnouncementDialogProps> = ({
  open,
  onOpenChange,
  announcement
}) => {
  // שאילתא לקבצי ההודעה
  const { data: attachments = [], refetch: refetchAttachments, isLoading: attachmentsLoading } = useQuery({
    queryKey: ['announcement-files', announcement?.id],
    queryFn: async () => {
      if (!announcement?.id) return [];

      dbLogger.info('Fetching files for announcement', { announcementId: announcement.id });

      const { data, error } = await supabase
        .from('announcement_files')
        .select('*')
        .eq('announcement_id', announcement.id)
        .order('uploaded_at', { ascending: false });

      if (error) {
        dbLogger.error('Error fetching announcement files', error, { announcementId: announcement.id });
        return [];
      }

      dbLogger.info('Found files for announcement', { announcementId: announcement.id, fileCount: data?.length || 0 });
      return data || [];
    },
    enabled: !!announcement?.id && open,
    staleTime: 30000,
  });

  const renderRecipientInfo = (announcement: Announcement) => {
    uiLogger.debug('Rendering recipient info for announcement', {
      title: announcement.title,
      targetTenantId: announcement.target_tenant_id,
      hasTargetTenant: !!announcement.target_tenant
    });

    if (announcement.target_tenant_id && announcement.target_tenant) {
      uiLogger.debug('Showing specific tenant', { tenantName: announcement.target_tenant.full_name });
      return (
        <>
          <User className="h-4 w-4" />
          <span>נשלח ל{announcement.target_tenant.full_name}</span>
        </>
      );
    } else if (announcement.target_tenant_id && !announcement.target_tenant) {
      uiLogger.warn('Target tenant ID exists but tenant data not loaded', { 
        targetTenantId: announcement.target_tenant_id 
      });
      return (
        <>
          <User className="h-4 w-4" />
          <span>נשלח לדייר ספציפי (טוען...)</span>
        </>
      );
    } else {
      uiLogger.debug('Showing all tenants for announcement', { announcementId: announcement.id });
      return (
        <>
          <Users className="h-4 w-4" />
          <span>נשלח לכל הדיירים</span>
        </>
      );
    }
  };

  if (!announcement) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="relative max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl" hideDefaultCloseButton>
        {/* כפתור סגירה מותאם אישית בצד שמאל למעלה */}
        <DialogClose className="absolute left-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
          <X className="h-4 w-4" />
          <span className="sr-only">סגור</span>
        </DialogClose>
        <DialogHeader>
          <DialogTitle className="text-right flex items-center justify-between">
            <div className="flex items-center gap-2">
              צפייה בהודעה
              {attachments.length > 0 && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  <Paperclip className="w-3 h-3 ml-1" />
                  {attachments.length} קבצים
                </Badge>
              )}
            </div>
            {/* כפתור רענון הוסר */}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* תגית שם הפרויקט הוסרה */}

          <div>
            <h3 className="font-semibold text-gray-900 text-right text-xl mb-2">
              {announcement.title}
            </h3>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-700 text-right whitespace-pre-wrap leading-relaxed">
              {announcement.content}
            </p>
          </div>

          {attachmentsLoading ? (
            <div className="border-t pt-4">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            </div>
          ) : attachments.length > 0 ? (
            <div className="border-t pt-4">
              <AttachmentsList files={attachments} />
            </div>
          ) : null}

          <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formatDate(announcement.created_at)}
            </div>
            <div className="flex items-center gap-1">
              {renderRecipientInfo(announcement)}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewAnnouncementDialog;
