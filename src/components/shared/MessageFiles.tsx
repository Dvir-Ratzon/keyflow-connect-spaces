
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Eye, File, Image, FileText, Sheet, Archive, ExternalLink } from 'lucide-react';
import { ServiceRequestResponseFile } from '@/hooks/useServiceRequestResponses';

interface MessageFilesProps {
  files: ServiceRequestResponseFile[];
}

const MessageFiles = ({ files }: MessageFilesProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!files || files.length === 0) return null;

  const getFileIcon = (file: ServiceRequestResponseFile) => {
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

  const isImage = (file: ServiceRequestResponseFile) => {
    return file.file_type?.startsWith('image/') || 
           /\.(jpg|jpeg|png|gif|webp)$/i.test(file.file_name);
  };

  const isPDF = (file: ServiceRequestResponseFile) => {
    return file.file_type === 'application/pdf' || 
           file.file_name.toLowerCase().endsWith('.pdf');
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFileClick = (file: ServiceRequestResponseFile) => {
    if (isImage(file)) {
      setSelectedImage(file.file_url);
    } else if (isPDF(file)) {
      // Open PDF in new tab
      window.open(file.file_url, '_blank', 'noopener,noreferrer');
    } else {
      // For other files, trigger download
      downloadFile(file);
    }
  };

  const downloadFile = (file: ServiceRequestResponseFile) => {
    try {
      const link = document.createElement('a');
      link.href = file.file_url;
      link.download = file.file_name;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
      // Fallback: open in new tab
      window.open(file.file_url, '_blank', 'noopener,noreferrer');
    }
  };

  const getActionIcon = (file: ServiceRequestResponseFile) => {
    if (isImage(file)) {
      return <Eye className="h-4 w-4 opacity-70" />;
    } else if (isPDF(file)) {
      return <ExternalLink className="h-4 w-4 opacity-70" />;
    } else {
      return <Download className="h-4 w-4 opacity-70" />;
    }
  };

  const getActionText = (file: ServiceRequestResponseFile) => {
    if (isImage(file)) {
      return 'צפייה';
    } else if (isPDF(file)) {
      return 'פתיחה';
    } else {
      return 'הורדה';
    }
  };

  return (
    <>
      <div className="mt-2 space-y-1">
        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center gap-2 bg-white/20 rounded-lg p-2 hover:bg-white/30 transition-colors"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer" onClick={() => handleFileClick(file)}>
              {getFileIcon(file)}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{file.file_name}</div>
                {file.file_size && (
                  <div className="text-xs opacity-70">{formatFileSize(file.file_size)}</div>
                )}
              </div>
              {getActionIcon(file)}
            </div>
            
            {/* Separate download button for all files */}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                downloadFile(file);
              }}
              className="h-6 w-6 p-0 opacity-70 hover:opacity-100 shrink-0"
              title="הורד קובץ"
            >
              <Download className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>

      {/* Image Preview Modal */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>תצוגת תמונה</DialogTitle>
          </DialogHeader>
          {selectedImage && (
            <div className="flex justify-center">
              <img
                src={selectedImage}
                alt="תמונה מצורפת"
                className="max-w-full max-h-[70vh] object-contain rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MessageFiles;
