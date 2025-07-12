
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import { AlertTriangle, Database, Users, FileText, MessageSquare, Shield } from 'lucide-react';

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
      <DialogContent className="max-w-lg" dir="rtl" hideDefaultCloseButton>
        <DialogHeader>
          <DialogTitle className="text-center text-red-700 text-lg font-semibold">
            מחיקה מקיפה של פרויקט
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-red-700 mb-2">
              האם אתה בטוח שברצונך למחוק לצמיתות את הפרויקט?
            </h3>
            <p className="text-xl font-bold text-gray-900 bg-gray-100 p-2 rounded">
              "{project.name}"
            </p>
          </div>
          
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-red-700">מחיקה מקיפה ולא הפיכה!</span>
            </div>
            
            <p className="text-sm text-red-700 mb-4">
              פעולה זו תמחק <strong>לצמיתות</strong> את כל הנתונים הבאים:
            </p>
            
            <div className="grid grid-cols-1 gap-3 text-sm">
              <div className="flex items-center gap-2 text-red-700">
                <Shield className="h-4 w-4" />
                <span><strong>{project.tenants_count}</strong> דיירים כולל מחיקה מ-Authentication</span>
              </div>
              
              <div className="flex items-center gap-2 text-red-700">
                <Users className="h-4 w-4" />
                <span>כל פרופילי הדיירים ונתונים אישיים</span>
              </div>
              
              <div className="flex items-center gap-2 text-red-700">
                <Database className="h-4 w-4" />
                <span><strong>{project.total_requests}</strong> פניות שירות ותגובות</span>
              </div>
              
              <div className="flex items-center gap-2 text-red-700">
                <MessageSquare className="h-4 w-4" />
                <span>כל הצ'אטים, הודעות והתראות</span>
              </div>
              
              <div className="flex items-center gap-2 text-red-700">
                <FileText className="h-4 w-4" />
                <span>כל המסמכים, תמונות וקבצים</span>
              </div>
              
              <div className="flex items-center gap-2 text-red-700">
                <Database className="h-4 w-4" />
                <span>כל קודי הגישה ורשומות הפעילות</span>
              </div>
            </div>
            
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              <strong>חשוב:</strong> הדיירים יימחקו גם ממערכת ה-Authentication ולא יוכלו להתחבר למערכת יותר. 
              וודא שיש לך גיבוי של כל המידע החשוב לפני המחיקה.
            </p>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isDeleting}
              className="min-w-[100px]"
            >
              ביטול
            </Button>
            <Button 
              variant="destructive" 
              onClick={onConfirm}
              disabled={isDeleting}
              className="min-w-[120px]"
            >
              {isDeleting ? 'מוחק...' : 'מחק הכל לצמיתות'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProjectDialog;
