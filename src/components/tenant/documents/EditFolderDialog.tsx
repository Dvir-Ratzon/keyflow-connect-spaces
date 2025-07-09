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
import { useTenantFolders } from '@/hooks/useTenantDocuments';
import { useToast } from '@/hooks/use-toast';

interface EditFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderName: string;
}

const EditFolderDialog = ({ open, onOpenChange, folderName }: EditFolderDialogProps) => {
  const [newName, setNewName] = useState('');
  const { updateFolder } = useTenantFolders();
  const { toast } = useToast();

  useEffect(() => {
    if (open && folderName) {
      setNewName(folderName);
    }
  }, [open, folderName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedName = newName.trim();
    if (!trimmedName) {
      toast({
        title: "שגיאה",
        description: "שם התיקיה לא יכול להיות רק",
        variant: "destructive",
      });
      return;
    }

    if (trimmedName === folderName) {
      onOpenChange(false);
      return;
    }

    try {
      await updateFolder.mutateAsync({
        oldName: folderName,
        newName: trimmedName
      });
      
      toast({
        title: "הצלחה!",
        description: "שם התיקיה עודכן בהצלחה",
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating folder:', error);
      toast({
        title: "שגיאה",
        description: "אירעה שגיאה בעדכון שם התיקיה",
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    setNewName('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">ערוך שם תיקיה</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="folderName" className="text-right">
                שם התיקיה
              </Label>
              <Input
                id="folderName"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="הזן שם תיקיה חדש"
                className="text-right"
                dir="rtl"
                maxLength={50}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={updateFolder.isPending}
            >
              ביטול
            </Button>
            <Button
              type="submit"
              disabled={updateFolder.isPending || !newName.trim()}
            >
              {updateFolder.isPending ? 'מעדכן...' : 'עדכן'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditFolderDialog;