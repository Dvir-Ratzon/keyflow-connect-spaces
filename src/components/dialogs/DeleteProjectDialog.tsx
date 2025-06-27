
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import { AlertTriangle } from 'lucide-react';

interface DeleteProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectWithStats | null;
  onConfirm: () => void;
  isDeleting: boolean;
}

const DeleteProjectDialog: React.FC<DeleteProjectDialogProps> = ({
  open,
  onOpenChange,
  project,
  onConfirm,
  isDeleting
}) => {
  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            מחיקת פרויקט
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-right text-gray-700">
            האם אתה בטוח שברצונך למחוק את הפרויקט <strong>"{project.name}"</strong>?
          </p>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-800 text-right">
              <strong>אזהרה:</strong> פעולה זו תמחק גם את כל הנתונים הקשורים לפרויקט:
            </p>
            <ul className="text-sm text-red-700 mt-2 space-y-1 text-right">
              <li>• כל הדיירים המשויכים לפרויקט</li>
              <li>• כל קריאות השירות</li>
              <li>• כל ההודעות והתגובות</li>
              <li>• כל קודי הגישה</li>
            </ul>
            <p className="text-sm text-red-800 mt-2 text-right font-medium">
              פעולה זו אינה ניתנת לביטול!
            </p>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isDeleting}
            >
              ביטול
            </Button>
            <Button 
              variant="destructive" 
              onClick={onConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? 'מוחק...' : 'מחק פרויקט'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProjectDialog;
