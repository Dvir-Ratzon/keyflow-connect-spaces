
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
import { AlertTriangle, Trash2, MessageSquare, FileText } from 'lucide-react';
import { useServiceRequestData } from '@/hooks/useServiceRequestData';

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
  const { data } = useServiceRequestData(requestId);
  const responses = data?.responses || [];
  const request = data?.request;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryName = (category: string) => {
    const categories: Record<string, string> = {
      electricity: 'חשמל',
      plumbing: 'אינסטלציה',
      hvac: 'מיזוג אוויר',
      gas: 'גז',
      dampness: 'רטיבות',
      windows: 'חלונות',
      doors: 'דלתות',
      cleaning: 'ניקיון',
      painting: 'צביעה',
      other: 'אחר'
    };
    return categories[category] || category;
  };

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
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="font-medium text-gray-900">פרטי הבקשה:</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">כותרת:</span>
                    <span className="font-medium max-w-48 truncate">{requestTitle}</span>
                  </div>
                  {request && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">קטגוריה:</span>
                        <span>{getCategoryName(request.profiles?.full_name || 'לא ידוע')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">נוצר בתאריך:</span>
                        <span>{formatDate(request.created_at)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">דייר:</span>
                        <span>{request.profiles?.full_name || 'לא ידוע'}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {responses.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-amber-600" />
                    <span className="font-medium text-amber-800">תגובות קיימות</span>
                  </div>
                  <p className="text-sm text-amber-700">
                    קיימות {responses.length} תגובות לבקשה זו שיימחקו יחד עם הבקשה.
                  </p>
                </div>
              )}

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
