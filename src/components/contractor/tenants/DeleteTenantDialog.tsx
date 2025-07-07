
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import { AlertTriangle, User, Building, Clock, Trash2 } from 'lucide-react';
import { TenantWithProjectData } from '@/hooks/contractor/types';

interface DeleteTenantDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tenant: TenantWithProjectData | null;
  onConfirm: (tenant: TenantWithProjectData) => void;
  isDeleting: boolean;
}

export const DeleteTenantDialog: React.FC<DeleteTenantDialogProps> = ({
  isOpen,
  onOpenChange,
  tenant,
  onConfirm,
  isDeleting,
}) => {
  const [countdown, setCountdown] = useState(5);
  const [canDelete, setCanDelete] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen && !isDeleting) {
      setCountdown(5);
      setCanDelete(false);
      setIsAnimating(true);
      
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
  }, [isOpen, isDeleting]);

  const handleConfirm = () => {
    if (tenant && canDelete && !isDeleting) {
      onConfirm(tenant);
    }
  };

  const handleCancel = () => {
    if (!isDeleting) {
      onOpenChange(false);
    }
  };

  if (!tenant) return null;

  const tenantName = tenant.tenant?.full_name || 'דייר לא השלים רישום';
  const apartmentNumber = tenant.tenant?.apartment_number || 'לא מוגדר';
  const projectName = tenant.project?.name || 'לא ידוע';

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent 
        dir="rtl" 
        className={`
          rounded-3xl border-0 shadow-2xl max-w-lg w-full p-0 overflow-hidden
          ${isAnimating ? 'animate-scale-in' : ''}
        `}
      >
        {/* Header עם רקע אדום מדורג */}
        <div className="bg-gradient-to-l from-red-500 to-red-600 p-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-red-600/20 backdrop-blur-sm"></div>
          <div className="relative z-10 flex items-center justify-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4 animate-pulse">
              <Trash2 className="w-10 h-10 text-white" />
            </div>
          </div>
          <AlertDialogHeader className="text-center space-y-2 relative z-10">
            <AlertDialogTitle className="text-2xl font-bold text-white text-right">
              מחיקת דייר לצמיתות
            </AlertDialogTitle>
            <AlertDialogDescription className="text-red-100 text-base text-right">
              פעולה זו בלתי הפיכה ותמחק את הדייר לצמיתות מהמערכת
            </AlertDialogDescription>
          </AlertDialogHeader>
        </div>

        {/* תוכן המידע */}
        <div className="p-6 bg-white">
          {/* פרטי הדייר */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-3 text-right flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              פרטי הדייר
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900">{tenantName}</span>
                <span className="text-gray-600">שם מלא:</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">{apartmentNumber}</span>
                <span className="text-gray-600">מספר דירה:</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">{projectName}</span>
                <span className="text-gray-600 flex items-center gap-1">
                  <Building className="w-4 h-4" />
                  פרויקט:
                </span>
              </div>
            </div>
          </div>

          {/* אזהרה מפורטת */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-right">
                <h4 className="font-bold text-red-800 mb-2">מה יימחק?</h4>
                <ul className="text-red-700 space-y-1 text-sm leading-relaxed">
                  <li>• חשבון הדייר במערכת (לא יוכל להתחבר)</li>
                  <li>• כל פניות השירות שלו</li>
                  <li>• כל ההודעות והתגובות שלו</li>
                  <li>• כל המסמכים שהעלה</li>
                  <li>• פרטיו האישיים והעדפותיו</li>
                </ul>
              </div>
            </div>
          </div>

          {/* מונה זמן */}
          {!canDelete && !isDeleting && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <span className="font-medium text-yellow-800">
                  המתן {countdown} שניות לפני המחיקה
                </span>
              </div>
              <div className="w-full bg-yellow-200 rounded-full h-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full transition-all duration-1000 ease-linear"
                  style={{ width: `${((5 - countdown) / 5) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* מצב מחיקה */}
          {isDeleting && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 text-center">
              <div className="flex items-center justify-center gap-3">
                <Spinner />
                <span className="font-medium text-blue-800">
                  מוחק דייר... אנא המתן
                </span>
              </div>
              <p className="text-blue-600 text-sm mt-2">
                מבצע מחיקה מלאה מהמערכת ומ-Supabase Auth
              </p>
            </div>
          )}
        </div>

        {/* כפתורים */}
        <AlertDialogFooter className="flex gap-3 p-6 bg-gray-50 border-t border-gray-100">
          <AlertDialogCancel asChild>
            <Button
              variant="outline"
              className="flex-1 font-medium border-gray-300 hover:bg-gray-100 text-gray-700"
              disabled={isDeleting}
              onClick={handleCancel}
            >
              ביטול
            </Button>
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={!canDelete || isDeleting}
            className={`
              flex-1 font-bold transition-all duration-300
              ${canDelete && !isDeleting 
                ? 'bg-red-600 hover:bg-red-700 shadow-lg hover:shadow-xl' 
                : 'bg-gray-400 cursor-not-allowed'
              }
            `}
          >
            {isDeleting ? (
              <div className="flex items-center gap-2">
                <Spinner />
                מוחק...
              </div>
            ) : canDelete ? (
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                מחק דייר לצמיתות
              </div>
            ) : (
              `המתן ${countdown} שניות`
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

