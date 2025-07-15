
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Calendar, Clock, User, Building, Eye, EyeOff, Download, FileText, Image, File } from 'lucide-react';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { uiLogger } from '@/utils/logger';

interface ViewAnnouncementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  announcementId: string | null;
  onMarkAsRead?: (announcementId: string) => void;
}

interface AnnouncementWithFiles {
  id: string;
  title: string;
  content: string;
  priority: string;
  created_at: string;
  expires_at: string | null;
  contractor: {
    full_name: string;
    company_name: string | null;
  };
  project: {
    name: string;
  };
  announcement_files: {
    id: string;
    file_name: string;
    file_url: string;
    file_type: string | null;
    file_size: number | null;
  }[];
}

export const ViewAnnouncementDialog = ({ 
  isOpen, 
  onClose, 
  announcementId, 
  onMarkAsRead 
}: ViewAnnouncementDialogProps) => {
  const [isContentVisible, setIsContentVisible] = useState(true);
  const queryClient = useQueryClient();

  const { data: announcement, isLoading, error } = useQuery({
    queryKey: ['announcement', announcementId],
    queryFn: async () => {
      if (!announcementId) return null;
      
      uiLogger.debug('Fetching announcement details', { announcementId });
      
      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          contractor:profiles!announcements_contractor_id_fkey(full_name, company_name),
          project:projects(name),
          announcement_files(id, file_name, file_url, file_type, file_size)
        `)
        .eq('id', announcementId)
        .single();

      if (error) {
        uiLogger.error('Error fetching announcement', error);
        throw error;
      }

      uiLogger.info('Announcement details fetched successfully', { 
        announcementId: data?.id,
        title: data?.title,
        filesCount: data?.announcement_files?.length || 0
      });

      return data as AnnouncementWithFiles;
    },
    enabled: !!announcementId && isOpen,
  });

  useEffect(() => {
    if (announcement && onMarkAsRead) {
      uiLogger.debug('Marking announcement as read', { announcementId: announcement.id });
      onMarkAsRead(announcement.id);
    }
  }, [announcement, onMarkAsRead]);

  const handleDownloadFile = async (fileUrl: string, fileName: string) => {
    try {
      uiLogger.info('Starting file download', { fileName, fileUrl });
      
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      uiLogger.info('File download completed', { fileName });
      toast.success(`הקובץ ${fileName} הורד בהצלחה`);
    } catch (error) {
      uiLogger.error('File download failed', error, { fileName, fileUrl });
      toast.error('שגיאה בהורדת הקובץ');
    }
  };

  const getFileIcon = (fileType: string | null, fileName: string) => {
    if (!fileType) {
      const extension = fileName.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
        return <Image className="h-4 w-4" />;
      }
    }
    
    if (fileType?.startsWith('image/')) {
      return <Image className="h-4 w-4" />;
    } else if (fileType?.includes('pdf') || fileName.toLowerCase().endsWith('.pdf')) {
      return <FileText className="h-4 w-4" />;
    } else {
      return <File className="h-4 w-4" />;
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '';
    
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'דחוף';
      case 'high':
        return 'גבוה';
      case 'medium':
        return 'בינוני';
      case 'low':
      default:
        return 'נמוך';
    }
  };

  const handleClose = () => {
    uiLogger.debug('Closing announcement dialog', { announcementId });
    onClose();
  };

  if (error) {
    uiLogger.error('Error in ViewAnnouncementDialog', error);
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right text-red-600">שגיאה בטעינת ההודעה</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <p className="text-gray-600">אירעה שגיאה בטעינת פרטי ההודעה</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">פרטי הודעה</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : announcement ? (
          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-6">
              {/* Header with title and priority */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-900 mb-2 text-right">
                    {announcement.title}
                  </h2>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge 
                      variant="outline" 
                      className={`${getPriorityColor(announcement.priority)} text-right`}
                    >
                      {getPriorityText(announcement.priority)}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Meta information */}
              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-right">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">שולח:</span>
                      <span className="font-medium">
                        {announcement.contractor?.company_name || announcement.contractor?.full_name}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-right">
                      <Building className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">פרויקט:</span>
                      <span className="font-medium">{announcement.project?.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-right">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">תאריך:</span>
                      <span className="font-medium">
                        {format(new Date(announcement.created_at), 'dd/MM/yyyy', { locale: he })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-right">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">שעה:</span>
                      <span className="font-medium">
                        {format(new Date(announcement.created_at), 'HH:mm', { locale: he })}
                      </span>
                    </div>
                    
                    {announcement.expires_at && (
                      <div className="flex items-center gap-2 text-right md:col-span-2">
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                        <span className="text-gray-600">תוקף עד:</span>
                        <span className="font-medium text-orange-600">
                          {format(new Date(announcement.expires_at), 'dd/MM/yyyy HH:mm', { locale: he })}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Separator />

              {/* Content section with toggle */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">תוכן ההודעה</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsContentVisible(!isContentVisible)}
                    className="flex items-center gap-2"
                  >
                    {isContentVisible ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        הסתר
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        הצג
                      </>
                    )}
                  </Button>
                </div>
                
                {isContentVisible && (
                  <Card>
                    <CardContent className="p-4">
                      <div 
                        className="prose prose-sm max-w-none text-right prose-headings:text-right prose-p:text-right prose-li:text-right"
                        dangerouslySetInnerHTML={{ 
                          __html: announcement.content.replace(/\n/g, '<br>') 
                        }}
                      />
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Files section */}
              {announcement.announcement_files && announcement.announcement_files.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">קבצים מצורפים</h3>
                    <div className="grid gap-3">
                      {announcement.announcement_files.map((file) => (
                        <Card key={file.id} className="hover:bg-gray-50 transition-colors">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                {getFileIcon(file.file_type, file.file_name)}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate text-right">
                                    {file.file_name}
                                  </p>
                                  {file.file_size && (
                                    <p className="text-xs text-gray-500 text-right">
                                      {formatFileSize(file.file_size)}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownloadFile(file.file_url, file.file_name)}
                                className="flex items-center gap-2 shrink-0"
                              >
                                <Download className="h-4 w-4" />
                                הורד
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
