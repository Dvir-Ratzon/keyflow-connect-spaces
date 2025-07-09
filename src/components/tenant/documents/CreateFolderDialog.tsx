
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FolderPlus } from 'lucide-react';
import { useTenantFolders } from '@/hooks/useTenantDocuments';

interface CreateFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateFolderDialog = ({ open, onOpenChange }: CreateFolderDialogProps) => {
  const [folderName, setFolderName] = useState('');
  const { folders, createFolder, isCreatingFolder } = useTenantFolders();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!folderName.trim()) {
      return;
    }

    createFolder(folderName.trim(), {
      onSuccess: () => {
        onOpenChange(false);
        setFolderName('');
      },
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    setFolderName('');
  };

  const defaultFolders = ['חוזים', 'אחריות', 'קבלות', 'מסמכים אישיים'];
  const suggestedFolders = defaultFolders.filter(folder => 
    !folders.some(existingFolder => existingFolder.name === folder)
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-right">
            <FolderPlus className="h-5 w-5" />
            צור תיקיה חדשה
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="folderName" className="text-right block">
              שם התיקייה
            </Label>
            <Input
              id="folderName"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="הכנס שם תיקייה..."
              className="text-right"
              dir="rtl"
              disabled={isCreatingFolder}
            />
          </div>

          {suggestedFolders.length > 0 && (
            <div className="space-y-2">
              <Label className="text-right block text-sm text-gray-600">
                תיקיות מוצעות:
              </Label>
              <div className="flex flex-wrap gap-2">
                {suggestedFolders.map((folder) => (
                  <Button
                    key={folder}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFolderName(folder)}
                    className="text-sm"
                    disabled={isCreatingFolder}
                  >
                    {folder}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isCreatingFolder}
              className="flex-1"
            >
              ביטול
            </Button>
            <Button
              type="submit"
              disabled={isCreatingFolder || !folderName.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isCreatingFolder ? 'יוצר...' : 'צור תיקיה'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
