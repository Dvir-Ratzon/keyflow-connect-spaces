
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenantDocuments } from '@/hooks/useTenantDocuments';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload, FileText, X } from 'lucide-react';
import { toast } from 'sonner';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete?: () => void;
}

export const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadComplete,
}) => {
  const { profile } = useAuth();
  const { uploadDocument } = useTenantDocuments();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');

  // Get user's projects
  const { data: projects = [] } = useQuery({
    queryKey: ['user-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          project_id,
          project:projects!project_tenants_project_id_fkey(
            id,
            name,
            address
          )
        `)
        .eq('tenant_id', profile.id);

      if (error) throw error;
      return data.map(pt => pt.project).filter(Boolean);
    },
    enabled: !!profile?.id && profile.role === 'tenant',
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('גודל הקובץ חייב להיות קטן מ-10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast.error('נא להזין כותרת למסמך');
      return;
    }
    
    if (!selectedFile) {
      toast.error('נא לבחור קובץ להעלאה');
      return;
    }

    if (!selectedProjectId) {
      toast.error('נא לבחור פרויקט');
      return;
    }

    try {
      await uploadDocument.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        file: selectedFile,
        project_id: selectedProjectId,
      });
      
      // Reset form
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      setSelectedProjectId('');
      
      // Call the completion callback if provided
      if (onUploadComplete) {
        onUploadComplete();
      }
      
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] rounded-xl bg-white" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-600" />
            העלאת מסמך חדש
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title" className="text-right">כותרת המסמך</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="הזן כותרת למסמך..."
              className="text-right"
              dir="rtl"
              required
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-right">תיאור (אופציונלי)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="הזן תיאור קצר..."
              className="text-right resize-none"
              dir="rtl"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="project" className="text-right">פרויקט</Label>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId} required>
              <SelectTrigger className="text-right">
                <SelectValue placeholder="בחר פרויקט..." />
              </SelectTrigger>
              <SelectContent dir="rtl">
                {projects.map((project: any) => (
                  <SelectItem key={project.id} value={project.id} className="text-right">
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="file" className="text-right">קובץ</Label>
            <div className="mt-1">
              <input
                id="file"
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
                className="hidden"
              />
              <label
                htmlFor="file"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
              >
                {selectedFile ? (
                  <div className="flex flex-col items-center text-center">
                    <FileText className="w-8 h-8 text-blue-600 mb-2" />
                    <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">לחץ לבחירת קובץ</p>
                    <p className="text-xs text-gray-400">PDF, DOC, תמונות עד 10MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              ביטול
            </Button>
            <Button
              type="submit"
              disabled={uploadDocument.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {uploadDocument.isPending ? 'מעלה...' : 'העלה מסמך'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
