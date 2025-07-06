
import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface DeleteServiceRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  requestTitle: string;
  requestId: string;
  isDeleting: boolean;
}

const DeleteServiceRequestDialog = ({
  open,
  onOpenChange,
  onConfirm,
  requestTitle,
  requestId,
  isDeleting
}: DeleteServiceRequestDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md" dir="rtl">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <AlertDialogTitle className="text-xl text-right">מחיקת בקשת שירות</AlertDialogTitle>
              <p className="text-sm text-gray-500 text-right">פעולה זו אינה ניתנת לביטול</p>
            </div>
          </div>
          
          <AlertDialogDescription asChild>
            <div className="space-y-4 text-right">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <span className="font-medium text-red-800">אזהרה חשובה</span>
                </div>
                <div className="text-sm text-red-700 space-y-1">
                  <p>• הבקשה תימחק לצמיתות עבור הקבלן והדייר</p>
                  <p>• כל התגובות והקבצים המצורפים יימחקו</p>
                  <p>• לא ניתן לשחזר את המידע לאחר המחיקה</p>
                </div>
              </div>

              <p className="text-center text-gray-700 font-medium">
                האם אתה בטוח שברצונך להמשיך?
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel 
            disabled={isDeleting}
            className="flex-1"
          >
            ביטול
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 flex-1"
          >
            {isDeleting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                מוחק...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                מחק בקשה
              </div>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteServiceRequestDialog;
