import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Building, Calendar, Paperclip, Download, Eye, File, Image, FileText, ExternalLink } from 'lucide-react';
import { formatDateTime } from '@/lib/serviceRequestUtils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AnnouncementFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
}

interface TenantAnnouncementCardProps {
  announcement: {
    id: string;
    title: string;
    content: string;
    created_at: string;
    target_tenant_id: string | null;
    project?: {
      name: string;
    };
    announcement_files?: AnnouncementFile[];
  };
}

export const TenantAnnouncementCard = React.memo(({ announcement }: TenantAnnouncementCardProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [downloadingFiles, setDownloadingFiles] = useState<Set<string>>(new Set());

  const getFileIcon = (file: AnnouncementFile) => {
    const fileType = file.file_type?.toLowerCase() || '';
    const fileName = file.file_name.toLowerCase();
    
    if (fileType.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName)) {
      return <Image className="h-4 w-4 text-blue-600" />;
    } else if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      return <FileText className="h-4 w-4 text-red-600" />;
    }
    return <File className="h-4 w-4 text-gray-600" />;
  };

  const isImage = (file: AnnouncementFile) => {
    return file.file_type?.startsWith('image/') || 
           /\.(jpg|jpeg|png|gif|webp)$/i.test(file.file_name);
  };

  const isPDF = (file: AnnouncementFile) => {
    return file.file_type === 'application/pdf' || 
           file.file_name.toLowerCase().endsWith('.pdf');
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['בתים', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const createSignedUrl = useCallback(async (file: AnnouncementFile) => {
    try {
      console.log('🔗 [TENANT] Creating signed URL for file:', file.file_name, 'Path:', file.file_url);
      const { data, error } = await supabase.storage
        .from('announcement-files')
        .createSignedUrl(file.file_url, 86400); // 24 שעות

      if (error) {
        console.error('❌ [TENANT] Error creating signed URL:', error);
        toast.error('שגיאה בטעינת הקובץ');
        return null;
      }

      console.log('✅ [TENANT] Successfully created signed URL for:', file.file_name);
      return data.signedUrl;
    } catch (error) {
      console.error('💥 [TENANT] Exception creating signed URL:', error);
      toast.error('שגיאה בטעינת הקובץ');
      return null;
    }
  }, []);

  const handleFileClick = useCallback(async (file: AnnouncementFile) => {
    const signedUrl = await createSignedUrl(file);
    if (!signedUrl) return;

    if (isImage(file)) {
      setSelectedImage(signedUrl);
    } else if (isPDF(file)) {
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } else {
      downloadFile(file, signedUrl);
    }
  }, [createSignedUrl]);

  const downloadFile = useCallback(async (file: AnnouncementFile, signedUrl?: string) => {
    if (downloadingFiles.has(file.id)) return;
    
    const url = signedUrl || await createSignedUrl(file);
    if (!url) return;
    
    setDownloadingFiles(prev => new Set(prev).add(file.id));
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = file.file_name;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 100);

      toast.success(`הקובץ ${file.file_name} מורד כעת`);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('שגיאה בהורדת הקובץ');
    } finally {
      setDownloadingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(file.id);
        return newSet;
      });
    }
  }, [createSignedUrl, downloadingFiles]);

  return (
    <>
      <Card className="bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="text-right">
              <CardTitle className="text-xl">{announcement.title}</CardTitle>
              <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                <Building className="h-4 w-4" />
                <span>{announcement.project?.name}</span>
              </div>
            </div>
            <Badge variant="outline" className={
              announcement.target_tenant_id 
                ? 'bg-purple-100 text-purple-800 border-purple-200' 
                : 'bg-green-100 text-green-800 border-green-200'
            }>
              {announcement.target_tenant_id ? 'פרטי' : 'כללי'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{announcement.content}</p>
          </div>
          
          {/* קבצים מצורפים */}
          {announcement.announcement_files && announcement.announcement_files.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                <Paperclip className="h-4 w-4" />
                קבצים מצורפים ({announcement.announcement_files.length})
              </div>
              <div className="space-y-2">
                {announcement.announcement_files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors"
                  >
                    {getFileIcon(file)}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{file.file_name}</div>
                      {file.file_size && (
                        <div className="text-xs text-gray-500">{formatFileSize(file.file_size)}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleFileClick(file)}
                        className="h-8 px-3"
                        title={isImage(file) ? 'צפייה בתמונה' : isPDF(file) ? 'פתח PDF' : 'הורד קובץ'}
                      >
                        {isImage(file) && <Eye className="h-4 w-4" />}
                        {isPDF(file) && <ExternalLink className="h-4 w-4" />}
                        {!isImage(file) && !isPDF(file) && <Download className="h-4 w-4" />}
                      </Button>
                      {(isImage(file) || isPDF(file)) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadFile(file)}
                          disabled={downloadingFiles.has(file.id)}
                          className="h-8 px-3"
                          title="הורד קובץ למחשב"
                        >
                          {downloadingFiles.has(file.id) ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="h-4 w-4" />
            <span>{formatDateTime(announcement.created_at)}</span>
          </div>
        </CardContent>
      </Card>

      {/* דיאלוג תצוגת תמונה */}
      {selectedImage && (
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>תצוגת תמונה</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center">
              <img
                src={selectedImage}
                alt="תמונה מצורפת"
                className="max-w-full max-h-[70vh] object-contain rounded-lg"
                onError={() => {
                  toast.error('שגיאה בטעינת התמונה');
                  setSelectedImage(null);
                }}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
});

TenantAnnouncementCard.displayName = 'TenantAnnouncementCard';