
import React, { memo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';

interface RequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: any;
}

const RequestDetailsModal = memo(({
  isOpen,
  onClose,
  request
}: RequestDetailsModalProps) => {
  if (!request) return null;

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'ממתין', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
      in_progress: { label: 'בטיפול', color: 'bg-blue-50 text-blue-700 border-blue-200' },
      completed: { label: 'הושלם', color: 'bg-green-50 text-green-700 border-green-200' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return (
      <span className={`${config.color} border font-medium px-3 py-1 text-sm rounded-full flex items-center gap-1 w-fit`}>
        {config.label}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { label: 'נמוך', color: 'bg-gray-50 text-gray-700 border-gray-200' },
      medium: { label: 'בינוני', color: 'bg-orange-50 text-orange-700 border-orange-200' },
      urgent: { label: 'דחוף', color: 'bg-red-50 text-red-700 border-red-200' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
    
    return (
      <span className={`${config.color} border font-medium px-3 py-1 text-sm rounded-full flex items-center gap-1 w-fit`}>
        <i className="fas fa-tag text-xs"></i>
        {config.label}
      </span>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-8" dir="rtl">
        <DialogHeader className="border-b border-gray-200 pb-6 mb-6">
          <DialogTitle className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-clipboard-list text-white"></i>
            </div>
            פרטי בקשת שירות
          </DialogTitle>
          <p className="text-gray-500 text-right mt-2 text-lg">צפה בפרטים המלאים של בקשת השירות</p>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2 mb-2">
                <i className="fas fa-user text-blue-600"></i>
                פרטי דייר
              </h3>
              <p className="text-gray-900 text-base font-medium">{request.tenant}</p>
              <p className="text-sm text-gray-600">דירה {request.apartment}</p>
              <p className="text-sm text-gray-600">{request.project || 'מגדלי הים התיכון'}</p>
            </div>
            
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2 mb-2">
                <i className="fas fa-tag text-green-600"></i>
                עדיפות
              </h3>
              {getPriorityBadge(request.priority)}
            </div>
            
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2 mb-2">
                <i className="fas fa-clock text-purple-600"></i>
                סטטוס
              </h3>
              {getStatusBadge(request.status)}
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-right font-bold text-gray-900 text-xl flex items-center gap-2">
              <i className="fas fa-clipboard-list text-gray-600"></i>
              פרטי הבקשה
            </h3>
            
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h4 className="text-right font-semibold text-gray-900 text-lg mb-2">נושא הבקשה</h4>
              <p className="text-gray-900 text-base">{request.subject}</p>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h4 className="text-right font-semibold text-gray-900 text-lg mb-2">תיאור מלא</h4>
              <p className="text-gray-900 text-base leading-relaxed">{request.description}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <i className="fas fa-calendar text-gray-600"></i>
                תאריך יצירה
              </h3>
              <p className="text-gray-900 text-base font-medium">
                {new Date(request.date).toLocaleDateString('he-IL')}
              </p>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <i className="fas fa-user-cog text-gray-600"></i>
                אחראי טיפול
              </h3>
              <p className="text-gray-900 text-base font-medium">אבי אינסטלציה</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
              <i className="fas fa-address-book text-gray-600"></i>
              פרטי יצירת קשר
            </h3>
            <div className="flex flex-col gap-2">
              <p className="text-gray-900 text-base font-medium flex items-center gap-2 justify-end">
                {request.tenant.toLowerCase().replace(' ', '.')}@example.com
                <i className="fas fa-envelope text-gray-400"></i>
              </p>
              <p className="text-gray-900 text-base font-medium flex items-center gap-2 justify-end">
                050-1234567
                <i className="fas fa-phone text-gray-400"></i>
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
              <i className="fas fa-map-marker-alt text-gray-600"></i>
              מיקום
            </h3>
            <div className="flex items-center gap-4 justify-end">
              <Button 
                className="h-8 px-4 text-xs rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50"
                variant="outline"
                size="sm"
              >
                <i className="fas fa-map ml-1"></i>
                הצג במפה
              </Button>
              <p className="text-gray-900 text-base font-medium">קומה 3, רחוב הרצל 1, תל אביב</p>
            </div>
          </div>
        </div>

        <div className="flex justify-start gap-4 pt-6 border-t border-gray-200 mt-8">
          <Button 
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 h-12 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
          >
            <i className="fas fa-edit ml-2"></i>
            ערוך בקשה
          </Button>
          
          <Button 
            className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-8 h-12 rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
          >
            <i className="fas fa-trash ml-2"></i>
            מחק בקשה
          </Button>
          
          <Button 
            onClick={onClose}
            className="px-8 h-12 border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 rounded-xl mr-auto"
            variant="outline"
          >
            <i className="fas fa-times ml-2"></i>
            סגור
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});

RequestDetailsModal.displayName = 'RequestDetailsModal';

export default RequestDetailsModal;
