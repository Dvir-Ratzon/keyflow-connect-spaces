
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ProjectWithStats } from '@/hooks/useContractorProjectsWithStats';
import { AlertTriangle, Database, Users, FileText, MessageSquare } from 'lucide-react';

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
      <DialogContent className="max-w-lg" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            מחיקת פרויקט - אזהרה חמורה
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-red-700 mb-2">
              האם אתה בטוח שברצונך למחוק את הפרויקט?
            </h3>
            <p className="text-xl font-bold text-gray-900 bg-gray-100 p-2 rounded">
              "{project.name}"
            </p>
          </div>
          
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <h4 className="font-semibold text-red-800">מחיקה מקיפה ובלתי הפיכה!</h4>
            </div>
            
            <p className="text-sm text-red-700 mb-4">
              פעולה זו תמחק <strong>לצמיתות</strong> את כל הנתונים הבאים:
            </p>
            
            <div className="grid grid-cols-1 gap-3 text-sm">
              <div className="flex items-center gap-2 text-red-700">
                <Users className="h-4 w-4" />
                <span><strong>{project.tenants_count}</strong> דיירים כולל חשבונות המשתמש שלהם</span>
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
            
            <div className="bg-red-100 border border-red-300 rounded p-3 mt-4">
              <p className="text-sm text-red-800 font-medium text-center">
                ⚠️ פעולה זו אינה ניתנת לביטול בשום אופן! ⚠️
              </p>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              <strong>המלצה:</strong> וודא שיש לך גיבוי של כל המידע החשוב לפני המחיקה.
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
              {isDeleting ? 'מוחק...' : 'מחק את הכל'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProjectDialog;
