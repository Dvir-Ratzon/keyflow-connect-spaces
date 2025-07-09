
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FolderPlus } from 'lucide-react';
import { useTenantFolders } from '@/hooks/useTenantDocuments';
import { toast } from 'sonner';

interface CreateFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateFolderDialog = ({ open, onOpenChange }: CreateFolderDialogProps) => {
  const [folderName, setFolderName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const { folders, refetch } = useTenantFolders();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!folderName.trim()) {
      toast.error('אנא הכנס שם תיקייה');
      return;
    }

    // Check if folder already exists
    const existingFolder = folders.find(folder => 
      folder.name.toLowerCase() === folderName.trim().toLowerCase()
    );
    
    if (existingFolder) {
      toast.error('תיקייה עם השם הזה כבר קיימת');
      return;
    }

    setIsCreating(true);
    
    try {
      // Since we're using folder_name as a field in documents, we just need to refetch
      // The folder will be created when the first document is uploaded to it
      await refetch();
      toast.success('התיקייה תיווצר עם העלאת המסמך הראשון');
      onOpenChange(false);
      setFolderName('');
    } catch (error) {
      console.error('Error creating folder:', error);
      toast.error('שגיאה ביצירת התיקייה');
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setFolderName('');
  };

  // Removed "הוראות שימוש" from default folders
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
              disabled={isCreating}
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
                    disabled={isCreating}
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
              disabled={isCreating}
              className="flex-1"
            >
              ביטול
            </Button>
            <Button
              type="submit"
              disabled={isCreating || !folderName.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isCreating ? 'יוצר...' : 'צור תיקיה'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
