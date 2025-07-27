
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useTenantDocuments } from '@/hooks/useTenantDocuments';
import { toast } from 'sonner';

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
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const { uploadDocument, isUploading } = useTenantDocuments();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Upload form submitted:', {
      hasFile: !!file,
      title: title.trim(),
      folderName,
      description: description.trim(),
      isUploading
    });
    
    if (!file || !title.trim()) {
      console.error('❌ Upload validation failed: Missing file or title');
      toast.error('אנא מלא את כל השדות הנדרשים');
      return;
    }

    if (!folderName) {
      console.error('❌ Upload validation failed: Missing folder name');
      toast.error('שגיאה: לא נבחרה תיקיה');
      return;
    }

    console.log('🚀 Calling uploadDocument...');
    uploadDocument(
      {
        file,
        folderName,
        title: title.trim(),
        description: description.trim() || undefined,
      },
      {
        onSuccess: () => {
          console.log('✅ Upload successful, closing dialog');
          handleClose();
        },
        onError: (error) => {
          console.error('❌ Upload failed:', error);
        }
      }
    );
  };

  const handleClose = () => {
    onOpenChange(false);
    setTitle('');
    setDescription('');
    setFile(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      if (!title) {
        setTitle(droppedFile.name.split('.')[0]);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name.split('.')[0]);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setTitle('');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / (1024 * 1024)) + ' MB';
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
    if (fileType.includes('word')) return <FileText className="h-6 w-6 text-blue-500" />;
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return <FileText className="h-6 w-6 text-green-500" />;
    if (fileType.includes('image')) return <FileText className="h-6 w-6 text-purple-500" />;
    return <FileText className="h-6 w-6 text-gray-600" />;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[90vw] sm:w-[85vw] md:w-[500px] max-w-[90vw] mx-2 sm:mx-auto p-3 sm:p-6" dir="rtl">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-2 sm:gap-3 text-right text-lg sm:text-xl">
            <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg">
              <Upload className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block">העלה מסמך חדש</span>
              <p className="text-xs sm:text-sm font-normal text-gray-600 mt-0.5 truncate">
                לתיקיה: {folderName}
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {/* Enhanced File Drop Zone */}
          <div className="space-y-3 sm:space-y-4">
            <Label className="text-sm sm:text-base font-medium">קובץ למעלה *</Label>
            <div
              className={`relative border-2 border-dashed rounded-xl p-4 sm:p-6 transition-all duration-200 ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : file
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="flex items-center gap-3 sm:gap-4">
                  {getFileIcon(file.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <p className="font-medium text-green-900 text-sm sm:text-base truncate">{file.name}</p>
                    </div>
                    <p className="text-xs sm:text-sm text-green-700 mt-1">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    className="text-gray-500 hover:text-red-600 min-w-[40px] min-h-[40px] sm:min-w-[32px] sm:min-h-[32px]"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className={`h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 transition-colors ${dragActive ? 'text-blue-600' : 'text-gray-400'}`} />
                  <div className="space-y-1 sm:space-y-2">
                    <p className="text-gray-600 font-medium text-sm sm:text-base">
                      גרור קובץ לכאן או לחץ לבחירה
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500">
                      תומך ב-PDF, Word, Excel, תמונות ועוד
                    </p>
                  </div>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
                    disabled={isUploading}
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-block mt-3 sm:mt-4 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer font-medium text-sm sm:text-base min-h-[44px] flex items-center justify-center"
                  >
                    בחר קובץ
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Title Field */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm sm:text-base font-medium">
              שם המסמך *
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="הכנס שם למסמך..."
              className="text-right text-sm sm:text-base min-h-[44px]"
              dir="rtl"
              disabled={isUploading}
              required
            />
          </div>

          {/* Description Field */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm sm:text-base font-medium">
              תיאור (אופציונלי)
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="הוסף תיאור למסמך..."
              className="text-right min-h-20 sm:min-h-24 text-sm sm:text-base"
              dir="rtl"
              disabled={isUploading}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 sm:gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isUploading}
              className="flex-1 min-h-[44px] text-sm sm:text-base"
            >
              ביטול
            </Button>
            <Button
              type="submit"
              disabled={isUploading || !file || !title.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 min-h-[44px] text-sm sm:text-base"
            >
              {isUploading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  מעלה...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  העלה מסמך
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
