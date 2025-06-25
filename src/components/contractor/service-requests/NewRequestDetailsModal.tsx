
import React, { memo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface NewRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: any;
}

const NewRequestDetailsModal = memo(({
  isOpen,
  onClose,
  request
}: NewRequestDetailsModalProps) => {
  if (!request) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'ממתין';
      case 'in_progress':
        return 'בטיפול';
      case 'completed':
        return 'הושלם';
      default:
        return 'לא ידוע';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'דחוף';
      case 'high':
        return 'גבוה';
      case 'medium':
        return 'בינוני';
      case 'low':
        return 'נמוך';
      default:
        return 'בינוני';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader className="text-right">
          <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2 justify-end">
            <span>פרטי בקשת שירות</span>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-clipboard-list text-white text-sm"></i>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Status and Priority Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-right">
              <label className="text-sm font-medium text-gray-600 block mb-2">סטטוס</label>
              <Badge className={`${getStatusColor(request.status)} border font-medium px-3 py-1 text-sm`}>
                {getStatusText(request.status)}
              </Badge>
            </div>
            <div className="text-right">
              <label className="text-sm font-medium text-gray-600 block mb-2">עדיפות</label>
              <Badge className={`${getPriorityColor(request.priority)} border font-medium px-3 py-1 text-sm`}>
                {getPriorityText(request.priority)}
              </Badge>
            </div>
          </div>

          {/* Tenant and Project Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg text-right">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 justify-end">
                <span>פרטי דייר</span>
                <i className="fas fa-user text-gray-600"></i>
              </h3>
              <p className="text-gray-800 font-medium">{request.tenant}</p>
              <p className="text-sm text-gray-600">דירה {request.apartment || 'לא צוין'}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-right">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 justify-end">
                <span>פרויקט</span>
                <i className="fas fa-building text-gray-600"></i>
              </h3>
              <p className="text-gray-800 font-medium">{request.project || 'לא צוין'}</p>
            </div>
          </div>

          {/* Request Details */}
          <div className="space-y-4">
            <div className="text-right">
              <label className="text-sm font-medium text-gray-600 block mb-2">נושא הבקשה</label>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-gray-900 font-medium">{request.subject}</p>
              </div>
            </div>
            
            <div className="text-right">
              <label className="text-sm font-medium text-gray-600 block mb-2">תיאור מפורט</label>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-gray-900 leading-relaxed">{request.description}</p>
              </div>
            </div>
          </div>

          {/* Date Information */}
          <div className="bg-blue-50 p-4 rounded-lg text-right">
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 justify-end">
              <span>תאריך יצירה</span>
              <i className="fas fa-calendar text-blue-600"></i>
            </h3>
            <p className="text-gray-800 font-medium">
              {new Date(request.date).toLocaleDateString('he-IL', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-200 gap-3">
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <i className="fas fa-edit ml-2"></i>
                ערוך סטטוס
              </Button>
              <Button
                variant="outline"
                className="text-green-600 border-green-200 hover:bg-green-50"
              >
                <i className="fas fa-phone ml-2"></i>
                צור קשר
              </Button>
            </div>
            
            <Button
              onClick={onClose}
              variant="outline"
              className="border-gray-300 hover:bg-gray-50"
            >
              <i className="fas fa-times ml-2"></i>
              סגור
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});

NewRequestDetailsModal.displayName = 'NewRequestDetailsModal';

export default NewRequestDetailsModal;
