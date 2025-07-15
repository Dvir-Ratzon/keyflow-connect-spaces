
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Paperclip, X, File, Image, FileText, Sheet, Archive } from 'lucide-react';
import { toast } from 'sonner';
import { uiLogger } from '@/utils/logger';

interface FileAttachmentProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
  maxFiles?: number;
  maxFileSize?: number; // in MB
  compact?: boolean;
}

const FileAttachment = ({ 
  files, 
  onFilesChange, 
  disabled = false, 
  maxFiles = 5,
  maxFileSize = 20, // Increased to 20MB
  compact = false
}: FileAttachmentProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    
    uiLogger.debug('Files selected for attachment', { 
      fileCount: selectedFiles.length,
      files: selectedFiles.map(f => ({ name: f.name, type: f.type, size: f.size }))
    });
    
    // Validate file count
    if (files.length + selectedFiles.length > maxFiles) {
      uiLogger.warn('File count limit exceeded', { 
        current: files.length, 
        selected: selectedFiles.length, 
        maxFiles 
      });
      toast.error(`ניתן לצרף עד ${maxFiles} קבצים`);
      return;
    }

    // Validate file sizes
    const oversizedFiles = selectedFiles.filter(file => file.size > maxFileSize * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      uiLogger.warn('Files exceed size limit', { 
        maxFileSize, 
        oversizedFiles: oversizedFiles.map(f => ({ name: f.name, size: f.size }))
      });
      toast.error(`גודל הקובץ לא יכול לעלות על ${maxFileSize}MB. קבצים גדולים מדי: ${oversizedFiles.map(f => f.name).join(', ')}`);
      return;
    }

    // Validate file types (more comprehensive check)
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain', 'text/rtf', 'application/rtf',
      'application/zip', 'application/x-rar-compressed', 'application/vnd.rar',
      'application/x-zip-compressed'
    ];

    const allowedExtensions = [
      '.jpg', '.jpeg', '.png', '.gif', '.webp',
      '.pdf', '.doc', '.docx', '.xls', '.xlsx',
      '.txt', '.rtf', '.zip', '.rar'
    ];

    const unsupportedFiles = selectedFiles.filter(file => {
      const hasValidType = allowedTypes.includes(file.type);
      const hasValidExtension = allowedExtensions.some(ext => 
        file.name.toLowerCase().endsWith(ext)
      );
      return !hasValidType && !hasValidExtension;
    });

    if (unsupportedFiles.length > 0) {
      uiLogger.warn('Unsupported file types selected', { 
        unsupportedFiles: unsupportedFiles.map(f => ({ name: f.name, type: f.type }))
      });
      toast.error(`סוגי קבצים לא נתמכים: ${unsupportedFiles.map(f => f.name).join(', ')}`);
      return;
    }

    uiLogger.info('Files validation passed, adding to selection', { 
      selectedCount: selectedFiles.length,
      totalAfter: files.length + selectedFiles.length
    });
    onFilesChange([...files, ...selectedFiles]);
    
    // Clear input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (indexToRemove: number) => {
    uiLogger.debug('Removing file from attachment', { 
      indexToRemove, 
      fileName: files[indexToRemove]?.name,
      totalFiles: files.length
    });
    onFilesChange(files.filter((_, index) => index !== indexToRemove));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    
    if (fileType.startsWith('image/')) {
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

  return (
    <div className="space-y-2">
      {/* File Input with expanded accept types */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        disabled={disabled}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.rtf,.zip,.rar"
      />
      
      {/* Attach Button */}
      {compact ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || files.length >= maxFiles}
          className="h-11 w-11 p-0 flex-shrink-0 rounded-full"
        >
          <Paperclip className="h-5 w-5" />
        </Button>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || files.length >= maxFiles}
          className="h-8 px-2"
        >
          <Paperclip className="h-4 w-4" />
          <span className="mr-2">צרף קבצים</span>
        </Button>
      )}

      {/* Selected Files - Only show if not in compact mode or if there are files */}
      {!compact && files.length > 0 && (
        <div className="space-y-1 max-h-24 overflow-y-auto">
          {files.map((file, index) => (
            <div key={index} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
              {getFileIcon(file)}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{file.name}</div>
                <div className="text-xs text-gray-500">{formatFileSize(file.size)}</div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileAttachment;
