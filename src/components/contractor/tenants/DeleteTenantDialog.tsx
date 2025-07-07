
import React, { useState, useEffect } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Trash2, User, Building2, MapPin, Clock } from 'lucide-react';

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

  const tenantName = tenant?.tenant?.full_name || 'דייר לא השלים רישום';
  const apartmentNumber = tenant?.tenant?.apartment_number || 'לא הוזן';
  const projectName = tenant?.project?.name || 'לא ידוע';
  const projectAddress = tenant?.project?.address || 'לא ידוע';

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
                מחיקת דייר
              </AlertDialogTitle>
              <p className="text-red-600 font-medium">
                פעולה זו אינה ניתנת לביטול
              </p>
            </div>
          </div>
        </div>

        {/* Tenant Information */}
        <div className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              פרטי הדייר
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-gray-600 font-medium min-w-[80px]">שם:</span>
                <span className="font-bold text-gray-900">{tenantName}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-600 font-medium min-w-[80px]">דירה:</span>
                <span className="font-semibold text-gray-800">{apartmentNumber}</span>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-gray-500" />
                <span className="font-semibold text-gray-800">{projectName}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700 text-sm">{projectAddress}</span>
              </div>
            </div>
          </div>

          {/* Warning Section */}
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-right flex-1">
                <h4 className="font-bold text-red-800 mb-2">אזהרה חשובה!</h4>
                <div className="text-sm text-red-700 space-y-1">
                  <p>• החשבון של הדייר יימחק לצמיתות מהמערכת</p>
                  <p>• כל פניות השירות שלו יימחקו</p>
                  <p>• כל ההודעות והקבצים הקשורים אליו יימחקו</p>
                  <p>• הדייר לא יוכל יותר להיכנס לחשבון שלו</p>
                </div>
              </div>
            </div>
          </div>

          {/* Countdown Section */}
          {!canDelete && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <div className="flex items-center justify-center gap-3">
                <Clock className="w-5 h-5 text-orange-600" />
                <span className="text-orange-800 font-medium">
                  אנא המתן {countdown} שניות לפני המחיקה
                </span>
              </div>
            </div>
          )}

          {/* Final Confirmation */}
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900 mb-2">
              האם אתה בטוח שברצונך למחוק את הדייר?
            </p>
            <p className="text-gray-600">
              פעולה זו תמחק את כל המידע לצמיתות
            </p>
          </div>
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
                  מוחק...
                </div>
              ) : !canDelete ? (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  המתן {countdown}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  מחק דייר
                </div>
              )}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
