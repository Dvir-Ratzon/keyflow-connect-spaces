
import React, { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Trash2, Clock } from 'lucide-react';

interface DeleteTenantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  tenant: any;
  isDeleting: boolean;
}

export const DeleteTenantDialog: React.FC<DeleteTenantDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  tenant,
  isDeleting
}) => {
  const [countdown, setCountdown] = useState(5);
  const [canDelete, setCanDelete] = useState(false);

  useEffect(() => {
    if (open) {
      setCountdown(5);
      setCanDelete(false);
      
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            setCanDelete(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [open]);

  const handleConfirm = () => {
    if (canDelete && !isDeleting) {
      onConfirm();
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent 
        dir="rtl" 
        className="max-w-lg w-full mx-4 rounded-2xl border-0 shadow-2xl bg-white p-0 overflow-hidden"
      >
        {/* Header with icon and warning */}
        <div className="bg-gradient-to-l from-red-50 to-red-100 p-6 border-b border-red-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1 text-right">
              <AlertDialogTitle className="text-2xl font-bold text-red-800 mb-1">
                מחיקת דייר לצמיתות
              </AlertDialogTitle>
              <p className="text-red-600 font-medium">
                פעולה זו אינה ניתנת לביטול
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Tenant Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-right">
              <h4 className="font-bold text-blue-800 mb-2">פרטי הדייר למחיקה</h4>
              <div className="text-sm text-blue-700 space-y-1">
                <p><strong>שם:</strong> {tenant?.tenant?.full_name || 'לא ידוע'}</p>
                <p><strong>אימייל:</strong> {tenant?.tenant?.email || 'לא ידוע'}</p>
                <p><strong>פרויקט:</strong> {tenant?.project?.name || 'לא ידוע'}</p>
                <p><strong>דירה:</strong> {tenant?.tenant?.apartment_number || 'לא הוזן'}</p>
              </div>
            </div>
          </div>

          {/* Warning Section */}
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-right flex-1">
                <h4 className="font-bold text-red-800 mb-2">מה יימחק לצמיתות?</h4>
                <div className="text-sm text-red-700 space-y-1">
                  <p>• <strong>החשבון של הדייר</strong> - מחיקה מוחלטת מהמערכת</p>
                  <p>• <strong>כל פניות השירות שלו</strong> - כולל תגובות וקבצים</p>
                  <p>• <strong>כל ההודעות והצ'אטים</strong> - כולל קבצים מצורפים</p>
                  <p>• <strong>כל המסמכים שלו</strong> - מסמכים אישיים ותיקיות</p>
                  <p>• <strong>כל ההתראות שלו</strong> - הודעות ועדכונים</p>
                  <p>• <strong>רשומות פעילות</strong> - היסטוריית השימוש</p>
                  <p>• <strong>גישה למערכת</strong> - הדייר לא יוכל יותר להתחבר</p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Warning */}
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
            <div className="text-center">
              <p className="text-orange-800 font-medium text-sm">
                ⚠️ זוהי מחיקה מקיפה ולצמיתות של כל נתוני הדייר במערכת
              </p>
              <p className="text-orange-700 text-sm mt-1">
                הפעולה דומה למחיקת פרויקט שלם - אין דרך לשחזר את המידע
              </p>
            </div>
          </div>

          {/* Countdown Section */}
          {!canDelete && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-center gap-3">
                <Clock className="w-5 h-5 text-gray-600" />
                <span className="text-gray-800 font-medium">
                  אנא המתן {countdown} שניות לפני המחיקה
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer with actions */}
        <AlertDialogFooter className="p-6 pt-0 gap-3">
          <AlertDialogCancel asChild>
            <Button
              variant="outline"
              className="flex-1 font-medium border-gray-300 hover:bg-gray-50"
              disabled={isDeleting}
            >
              ביטול
            </Button>
          </AlertDialogCancel>
          
          <AlertDialogAction asChild>
            <Button
              variant="destructive"
              onClick={handleConfirm}
              disabled={!canDelete || isDeleting}
              className={`flex-1 font-medium transition-all duration-200 ${
                !canDelete 
                  ? 'bg-gray-400 hover:bg-gray-400 cursor-not-allowed' 
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isDeleting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  מוחק לצמיתות...
                </div>
              ) : !canDelete ? (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  המתן {countdown}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  מחק דייר לצמיתות
                </div>
              )}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
