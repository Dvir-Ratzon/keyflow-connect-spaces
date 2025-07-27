import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Upload, File, X, Image, FileText } from 'lucide-react';
import { useTenantDocuments } from '@/hooks/useTenantDocuments';

interface EnhancedUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderName?: string;
}

export const EnhancedUploadDialog = ({ 
  open, 
  onOpenChange, 
  folderName = 'מסמכים כלליים'
}: EnhancedUploadDialogProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadDocument, isUploading } = useTenantDocuments();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) return;

    uploadDocument(
      {
        file,
        folderName,
        title: title.trim(),
        description: description.trim() || undefined,
      },
      {
        onSuccess: () => {
          handleClose();
        },
        onError: (error) => {
          console.error('Upload failed:', error);
        }
      }
    );
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      const selectedFile = droppedFiles[0];
      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setTitle('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image className="w-5 h-5 text-blue-600" />;
    }
    return <FileText className="w-5 h-5 text-gray-600" />;
  };

  const handleClose = () => {
    if (!isUploading) {
      setFile(null);
      setTitle('');
      setDescription('');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent 
        className="w-screen h-screen sm:w-auto sm:h-auto sm:max-w-md md:max-w-lg p-0 m-0 sm:m-6 rounded-none sm:rounded-lg overflow-hidden"
        hideDefaultCloseButton={isUploading}
      >
        {/* Mobile-optimized header */}
        <DialogHeader className="px-4 py-3 border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold text-right">
              העלאת מסמך חדש
            </DialogTitle>
            {!isUploading && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleClose}
                className="h-9 w-9 p-0 shrink-0"
              >
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground text-right mt-1">
            תיקיה: {folderName}
          </p>
        </DialogHeader>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-4 space-y-6">
            {/* Upload Area - Mobile Optimized */}
            <div
              className={`
                relative border-2 border-dashed rounded-lg p-6 text-center transition-colors min-h-[200px] flex flex-col justify-center
                ${isDragOver 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
                }
                ${file ? 'border-green-500 bg-green-50' : ''}
              `}
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
                disabled={isUploading}
              />
              
              {!file ? (
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-lg font-medium text-gray-900 mb-2">
                      גרור קבצים לכאן
                    </p>
                    <p className="text-lg font-medium text-gray-900 mb-1">
                      או לחץ לבחירה
                    </p>
                    <p className="text-sm text-gray-500">
                      PDF, Word, תמונות עד 10MB
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    {getFileIcon(file)}
                  </div>
                  <div>
                    <p className="text-lg font-medium text-gray-900 break-words px-2">
                      {file.name}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={removeFile}
                    disabled={isUploading}
                    className="mt-3"
                  >
                    <X className="w-4 h-4 ml-2" />
                    הסר קובץ
                  </Button>
                </div>
              )}
            </div>

            {/* Form Fields - Only show when file is selected */}
            {file && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-base font-medium text-gray-700 mb-3 text-right">
                    שם המסמך *
                  </label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="הזן שם למסמך"
                    className="text-right text-base h-12"
                    disabled={isUploading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-base font-medium text-gray-700 mb-3 text-right">
                    תיאור (אופציונלי)
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="הוסף תיאור למסמך"
                    className="text-right resize-none text-base min-h-[100px]"
                    disabled={isUploading}
                  />
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Fixed bottom buttons - only show when file is selected */}
        {file && (
          <div className="px-4 py-4 border-t bg-background sticky bottom-0">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isUploading}
                className="flex-1 h-12 text-base"
              >
                ביטול
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!file || !title.trim() || isUploading}
                className="flex-1 h-12 text-base"
              >
                {isUploading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                    מעלה...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 ml-2" />
                    העלה מסמך
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};