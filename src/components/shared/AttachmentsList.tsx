
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Eye, File, Image, FileText, Sheet, Archive, ExternalLink, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAnnouncementFiles } from '@/hooks/useAnnouncementFiles';

interface AttachmentFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
}

interface AttachmentsListProps {
  files: AttachmentFile[];
  className?: string;
}

const AttachmentsList = ({ files, className = '' }: AttachmentsListProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  
  const { files: filesWithUrls, loading, refreshSignedUrls } = useAnnouncementFiles(files);

  if (!files || files.length === 0) return null;

  const getFileIcon = (file: AttachmentFile) => {
    const fileType = file.file_type?.toLowerCase() || '';
    const fileName = file.file_name.toLowerCase();
    
    if (fileType.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName)) {
      return <Image className="h-4 w-4 text-blue-600" />;
    } else if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
      return <FileText className="h-4 w-4 text-red-600" />;
    } else if (
      fileType.includes('word') || 
      fileName.endsWith('.doc') || 
      fileName.endsWith('.docx')
    ) {
      return <FileText className="h-4 w-4 text-blue-700" />;
    } else if (
      fileType.includes('excel') || 
      fileType.includes('spreadsheet') ||
      fileName.endsWith('.xls') || 
      fileName.endsWith('.xlsx')
    ) {
      return <Sheet className="h-4 w-4 text-green-600" />;
    } else if (
      fileType.includes('zip') || 
      fileType.includes('rar') ||
      fileName.endsWith('.zip') || 
      fileName.endsWith('.rar')
    ) {
      return <Archive className="h-4 w-4 text-orange-600" />;
    }
    return <File className="h-4 w-4 text-gray-600" />;
  };

  const isImage = (file: AttachmentFile) => {
    return file.file_type?.startsWith('image/') || 
           /\.(jpg|jpeg|png|gif|webp)$/i.test(file.file_name);
  };

  const isPDF = (file: AttachmentFile) => {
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

  const getSignedUrl = (file: any) => {
    const fileWithUrl = filesWithUrls.find(f => f.id === file.id);
    return fileWithUrl?.signedUrl || null;
  };

  const handleFileClick = (file: AttachmentFile) => {
    const signedUrl = getSignedUrl(file);
    
    if (!signedUrl) {
      toast.error('לא ניתן לטעון את הקובץ כרגע');
      refreshSignedUrls();
      return;
    }

    if (isImage(file)) {
      setSelectedImage(signedUrl);
    } else if (isPDF(file)) {
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } else {
      downloadFile(file);
    }
  };

  const downloadFile = async (file: AttachmentFile) => {
    if (downloading === file.id) return;
    
    const signedUrl = getSignedUrl(file);
    
    if (!signedUrl) {
      toast.error('לא ניתן להוריד את הקובץ כרגע');
      refreshSignedUrls();
      return;
    }
    
    setDownloading(file.id);
    
    try {
      const response = await fetch(signedUrl);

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
      toast.error(`שגיאה בהורדת הקובץ: ${error instanceof Error ? error.message : 'שגיאה לא ידועה'}`);
    } finally {
      setDownloading(null);
    }
  };

  const getActionIcon = (file: AttachmentFile) => {
    if (isImage(file)) {
      return <Eye className="h-4 w-4 opacity-70" />;
    } else if (isPDF(file)) {
      return <ExternalLink className="h-4 w-4 opacity-70" />;
    } else {
      return <Download className="h-4 w-4 opacity-70" />;
    }
  };

  return (
    <>
      <div className={`space-y-2 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-gray-700 mb-2">
            קבצים מצורפים ({files.length})
          </div>
          {loading && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <RefreshCw className="h-3 w-3 animate-spin" />
              טוען קישורים...
            </div>
          )}
        </div>
        
        {filesWithUrls.map((file) => (
          <div
            key={file.id}
            className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors cursor-pointer"
            onClick={() => handleFileClick(file)}
          >
            {getFileIcon(file)}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{file.file_name}</div>
              {file.file_size && (
                <div className="text-xs text-gray-500">{formatFileSize(file.file_size)}</div>
              )}
            </div>
            <div className="flex items-center gap-1">
              {getActionIcon(file)}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadFile(file);
                }}
                disabled={downloading === file.id}
                className="h-6 w-6 p-0 opacity-70 hover:opacity-100 shrink-0"
                title="הורד קובץ למחשב"
              >
                {downloading === file.id ? (
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Download className="h-3 w-3" />
                )}
              </Button>
            </div>
          </div>
        ))}
      </div>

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
};

export default AttachmentsList;
