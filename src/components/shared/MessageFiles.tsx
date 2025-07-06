
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Eye, File, Image } from 'lucide-react';
import { ServiceRequestResponseFile } from '@/hooks/useServiceRequestResponses';

interface MessageFilesProps {
  files: ServiceRequestResponseFile[];
}

const MessageFiles = ({ files }: MessageFilesProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!files || files.length === 0) return null;

  const getFileIcon = (file: ServiceRequestResponseFile) => {
    if (file.file_type?.startsWith('image/')) {
      return <Image className="h-4 w-4 text-blue-600" />;
    }
    return <File className="h-4 w-4 text-gray-600" />;
  };

  const isImage = (file: ServiceRequestResponseFile) => {
    return file.file_type?.startsWith('image/') || 
           /\.(jpg|jpeg|png|gif|webp)$/i.test(file.file_name);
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
    } else {
      window.open(file.file_url, '_blank');
    }
  };

  return (
    <>
      <div className="mt-2 space-y-1">
        {files.map((file) => (
          <div
            key={file.id}
            className="flex items-center gap-2 bg-white/20 rounded-lg p-2 cursor-pointer hover:bg-white/30 transition-colors"
            onClick={() => handleFileClick(file)}
          >
            {getFileIcon(file)}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{file.file_name}</div>
              {file.file_size && (
                <div className="text-xs opacity-70">{formatFileSize(file.file_size)}</div>
              )}
            </div>
            {isImage(file) ? (
              <Eye className="h-4 w-4 opacity-70" />
            ) : (
              <Download className="h-4 w-4 opacity-70" />
            )}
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
