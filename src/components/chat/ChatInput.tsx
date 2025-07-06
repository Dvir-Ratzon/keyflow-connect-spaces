
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Send, Lock, X, File, Image, FileText, Sheet, Archive } from 'lucide-react';
import FileAttachment from '@/components/shared/FileAttachment';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  attachedFiles: File[];
  onFilesChange: (files: File[]) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  showInternalOption?: boolean;
  isInternal?: boolean;
  onInternalChange?: (checked: boolean) => void;
}

const ChatInput = ({
  message,
  onMessageChange,
  attachedFiles,
  onFilesChange,
  onSubmit,
  isSubmitting,
  showInternalOption = false,
  isInternal = false,
  onInternalChange
}: ChatInputProps) => {
  const removeFile = (indexToRemove: number) => {
    onFilesChange(attachedFiles.filter((_, index) => index !== indexToRemove));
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
    <div className="bg-white border-t p-4">
      <form onSubmit={onSubmit} className="space-y-3">
        {showInternalOption && onInternalChange && (
          <div className="flex items-center gap-3 px-1">
            <Checkbox
              id="internal"
              checked={isInternal}
              onCheckedChange={(checked) => onInternalChange(checked === true)}
              disabled={isSubmitting}
              className="rounded-md"
            />
            <label htmlFor="internal" className="text-sm text-gray-600 cursor-pointer flex items-center gap-1">
              <Lock className="w-3 h-3" />
              הודעה פנימית (לא תוצג לדייר)
            </label>
          </div>
        )}

        {/* Selected Files Display */}
        {attachedFiles.length > 0 && (
          <div className="space-y-1 max-h-24 overflow-y-auto">
            {attachedFiles.map((file, index) => (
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
        
        {/* Input Line with File Button and Send Button */}
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Input
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder="הקלד הודעה..."
              className="rounded-full border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none min-h-[44px] py-3"
              disabled={isSubmitting}
              dir="rtl"
            />
          </div>
          
          {/* File Attachment Button */}
          <FileAttachment
            files={attachedFiles}
            onFilesChange={onFilesChange}
            disabled={isSubmitting}
            compact={true}
            maxFileSize={20}
          />
          
          {/* Send Button */}
          <Button
            type="submit"
            disabled={(!message.trim() && attachedFiles.length === 0) || isSubmitting}
            className={`rounded-full h-11 w-11 p-0 flex-shrink-0 ${
              isInternal 
                ? 'bg-orange-600 hover:bg-orange-700' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;
