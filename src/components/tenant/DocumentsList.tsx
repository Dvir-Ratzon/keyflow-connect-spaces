
import React, { useState } from 'react';
import { TenantDocument, useTenantDocuments } from '@/hooks/useTenantDocuments';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  FileText,
  Download,
  Edit,
  Trash2,
  Calendar,
  User,
  Building,
  Eye,
  File,
  Image,
  FileType
} from 'lucide-react';
import { toast } from 'sonner';

interface DocumentsListProps {
  documents: TenantDocument[];
  showTenant?: boolean;
}

export const DocumentsList: React.FC<DocumentsListProps> = ({
  documents,
  showTenant = true,
}) => {
  const { deleteDocument, updateDocument } = useTenantDocuments();
  const [editingDocument, setEditingDocument] = useState<TenantDocument | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <File className="w-5 h-5 text-gray-500" />;
    
    if (fileType.includes('image')) {
      return <Image className="w-5 h-5 text-green-600" />;
    } else if (fileType.includes('pdf')) {
      return <FileText className="w-5 h-5 text-red-600" />;
    } else if (fileType.includes('word') || fileType.includes('document')) {
      return <FileType className="w-5 h-5 text-blue-600" />;
    }
    
    return <File className="w-5 h-5 text-gray-500" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDownload = (document: TenantDocument) => {
    window.open(document.file_url, '_blank');
  };

  const handleEdit = (document: TenantDocument) => {
    setEditingDocument(document);
    setEditTitle(document.title);
    setEditDescription(document.description || '');
  };

  const handleSaveEdit = async () => {
    if (!editingDocument) return;
    
    try {
      await updateDocument.mutateAsync({
        id: editingDocument.id,
        title: editTitle,
        description: editDescription,
      });
      setEditingDocument(null);
    } catch (error) {
      console.error('Edit error:', error);
    }
  };

  const handleDelete = async (documentId: string) => {
    try {
      await deleteDocument.mutateAsync(documentId);
      setDeleteConfirmId(null);
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  if (documents.length === 0) {
    return (
      <Card className="text-center py-12 bg-white rounded-2xl border border-border shadow-md">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-lg font-medium text-foreground mb-1">אין מסמכים</p>
            <p className="text-sm text-muted-foreground">לא נמצאו מסמכים במערכת</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {documents.map((document) => (
          <Card key={document.id} className="p-4 bg-white rounded-2xl border border-border shadow-md hover:shadow-lg transition-all duration-300">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex-shrink-0">
                {getFileIcon(document.file_type)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-foreground line-clamp-2 text-right">
                  {document.title}
                </h3>
                {document.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 text-right">
                    {document.description}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2 mb-4">
              {showTenant && document.tenant && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <User className="w-3 h-3" />
                  <span>{document.tenant.full_name}</span>
                </div>
              )}
              
              {document.project && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Building className="w-3 h-3" />
                  <span>{document.project.name}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(document.created_at)}</span>
              </div>

              {document.file_size && (
                <div className="flex items-center justify-between text-xs">
                  <Badge variant="secondary" className="text-xs">
                    {document.file_type?.split('/')[1]?.toUpperCase() || 'קובץ'}
                  </Badge>
                  <span className="text-muted-foreground">
                    {formatFileSize(document.file_size)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => handleDownload(document)}
                variant="outline"
                size="sm"
                className="flex-1 h-8 text-xs rounded-lg border-border text-blue-600 hover:bg-blue-50 hover:border-blue-300"
              >
                <Download className="w-3 h-3 mr-1" />
                הורד
              </Button>
              <Button
                onClick={() => handleEdit(document)}
                variant="outline"
                size="sm"
                className="h-8 px-2 text-xs rounded-lg border-border text-green-600 hover:bg-green-50 hover:border-green-300"
              >
                <Edit className="w-3 h-3" />
              </Button>
              <Button
                onClick={() => setDeleteConfirmId(document.id)}
                variant="outline"
                size="sm"
                className="h-8 px-2 text-xs rounded-lg border-border text-red-600 hover:bg-red-50 hover:border-red-300"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Edit Document Dialog */}
      <Dialog open={!!editingDocument} onOpenChange={() => setEditingDocument(null)}>
        <DialogContent className="sm:max-w-[425px] rounded-xl bg-white" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">עריכת מסמך</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title" className="text-right">כותרת</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="text-right"
                dir="rtl"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-description" className="text-right">תיאור</Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="text-right resize-none"
                dir="rtl"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setEditingDocument(null)}
              className="flex-1"
            >
              ביטול
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={updateDocument.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {updateDocument.isPending ? 'שומר...' : 'שמור'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="sm:max-w-[425px] rounded-xl bg-white" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">מחיקת מסמך</DialogTitle>
          </DialogHeader>
          
          <p className="text-right text-muted-foreground">
            האם אתה בטוח שברצונך למחוק את המסמך? פעולה זו לא ניתנת לביטול.
          </p>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              className="flex-1"
            >
              ביטול
            </Button>
            <Button
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              disabled={deleteDocument.isPending}
              variant="destructive"
              className="flex-1"
            >
              {deleteDocument.isPending ? 'מוחק...' : 'מחק'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
