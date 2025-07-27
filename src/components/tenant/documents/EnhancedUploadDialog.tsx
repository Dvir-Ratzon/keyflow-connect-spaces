import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Upload, File, X, Image, FileText, Plus } from 'lucide-react';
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
    if (bytes === 0) return '0 בתים';
    const k = 1024;
    const sizes = ['בתים', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image className="w-6 h-6 text-primary" />;
    }
    return <FileText className="w-6 h-6 text-primary" />;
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
        className="w-[calc(100vw-1rem)] h-[calc(100vh-1rem)] sm:w-auto sm:h-auto sm:max-w-md md:max-w-lg lg:max-w-xl p-0 rounded-lg overflow-hidden flex flex-col max-h-[90vh]"
        hideDefaultCloseButton={true}
      >
        {/* Enhanced RTL Header */}
        <DialogHeader className="px-4 sm:px-6 py-4 border-b bg-background/95 backdrop-blur-sm sticky top-0 z-10 shrink-0" dir="rtl">
          <div className="flex items-center justify-between gap-4">
            <DialogTitle className="text-lg sm:text-xl font-bold text-foreground flex-1">
              העלאת מסמך חדש
            </DialogTitle>
            {!isUploading && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleClose}
                className="h-10 w-10 p-0 shrink-0 hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <X className="h-5 w-5" />
                <span className="sr-only">סגור</span>
              </Button>
            )}
          </div>
          <div className="text-sm text-muted-foreground text-right mt-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md font-medium">
              <File className="w-3 h-3" />
              {folderName}
            </span>
          </div>
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="px-4 sm:px-6 py-4 sm:py-6 space-y-6">
            {/* Enhanced Upload Area */}
            <div
              className={`
                relative border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-all duration-200 min-h-[200px] sm:min-h-[240px] flex flex-col justify-center group
                ${isDragOver 
                  ? 'border-primary bg-primary/5 scale-[1.02]' 
                  : file 
                    ? 'border-primary bg-primary/5' 
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5'
                }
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
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt,.xlsx,.pptx"
                disabled={isUploading}
              />
              
              {!file ? (
                <div className="space-y-4 sm:space-y-6">
                  <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-lg sm:text-xl font-bold text-foreground">
                      גרור קבצים לכאן
                    </p>
                    <div className="flex items-center justify-center gap-3">
                      <div className="h-px bg-border flex-1"></div>
                      <span className="text-sm text-muted-foreground font-medium">או</span>
                      <div className="h-px bg-border flex-1"></div>
                    </div>
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="mx-auto h-12 px-6 text-base font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
                      disabled={isUploading}
                    >
                      <Plus className="w-5 h-5 ml-2" />
                      בחר קבצים
                    </Button>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                      PDF, Word, Excel, PowerPoint, תמונות<br />
                      <span className="font-medium">עד 10MB</span>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-6">
                  <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-full flex items-center justify-center">
                    {getFileIcon(file)}
                  </div>
                  <div className="space-y-3">
                    <p className="text-base sm:text-lg font-bold text-foreground break-words px-2 leading-relaxed">
                      {file.name}
                    </p>
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                      <File className="w-3 h-3" />
                      {formatFileSize(file.size)}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={removeFile}
                    disabled={isUploading}
                    className="mt-4 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                  >
                    <X className="w-4 h-4 ml-2" />
                    הסר קובץ
                  </Button>
                </div>
              )}
            </div>

            {/* Enhanced Form Fields */}
            {file && (
              <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
                <div className="space-y-3">
                  <label className="block text-base font-bold text-foreground">
                    שם המסמך <span className="text-destructive">*</span>
                  </label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="הזן שם למסמך..."
                    className="text-right text-base h-12 bg-background border-2 focus:border-primary transition-colors"
                    disabled={isUploading}
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-base font-bold text-foreground">
                    תיאור <span className="text-muted-foreground text-sm font-normal">(אופציונלי)</span>
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="הוסף תיאור קצר למסמך..."
                    className="text-right resize-none text-base min-h-[120px] bg-background border-2 focus:border-primary transition-colors"
                    disabled={isUploading}
                  />
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Enhanced Fixed Bottom Actions */}
        {file && (
          <div className="px-4 sm:px-6 py-4 border-t bg-background/95 backdrop-blur-sm sticky bottom-0 shrink-0">
            <div className="flex gap-3" dir="rtl">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isUploading}
                className="flex-1 h-12 text-base font-medium hover:bg-muted transition-colors"
              >
                ביטול
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!file || !title.trim() || isUploading}
                className="flex-1 h-12 text-base font-medium bg-primary hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin ml-2" />
                    מעלה מסמך...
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