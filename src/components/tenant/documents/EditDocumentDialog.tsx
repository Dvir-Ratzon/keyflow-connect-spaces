import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTenantDocuments, TenantDocument } from '@/hooks/useTenantDocuments';
import { useToast } from '@/hooks/use-toast';

interface EditDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: TenantDocument | null;
}

const EditDocumentDialog = ({ open, onOpenChange, document }: EditDocumentDialogProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const { updateDocument } = useTenantDocuments();
  const { toast } = useToast();

  useEffect(() => {
    if (open && document) {
      setTitle(document.title);
      setDescription(document.description || '');
    }
  }, [open, document]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!document) return;
    
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      toast({
        title: "שגיאה",
        description: "שם המסמך לא יכול להיות ריק",
        variant: "destructive",
      });
      return;
    }

    if (trimmedTitle === document.title && description.trim() === (document.description || '')) {
      onOpenChange(false);
      return;
    }

    try {
      await updateDocument.mutateAsync({
        documentId: document.id,
        title: trimmedTitle,
        description: description.trim()
      });
      
      toast({
        title: "הצלחה!",
        description: "המסמך עודכן בהצלחה",
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating document:', error);
      toast({
        title: "שגיאה",
        description: "אירעה שגיאה בעדכון המסמך",
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">ערוך מסמך</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="documentTitle" className="text-right">
                שם המסמך
              </Label>
              <Input
                id="documentTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="הזן שם מסמך"
                className="text-right"
                dir="rtl"
                maxLength={100}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="documentDescription" className="text-right">
                תיאור (אופציונלי)
              </Label>
              <Textarea
                id="documentDescription"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="הזן תיאור המסמך"
                className="text-right min-h-[100px]"
                dir="rtl"
                maxLength={500}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={updateDocument.isPending}
            >
              ביטול
            </Button>
            <Button
              type="submit"
              disabled={updateDocument.isPending || !title.trim()}
            >
              {updateDocument.isPending ? 'מעדכן...' : 'עדכן'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDocumentDialog;