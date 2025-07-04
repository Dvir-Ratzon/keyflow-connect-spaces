import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

interface ServiceRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequest;
  projects: Array<{ id: string; name: string; address: string }>;
  getTenantName: (tenantId: string) => string;
  getUnitNumber: (tenantId: string, projectId: string) => string;
}

const ServiceRequestDetailsModal = ({
  isOpen,
  onClose,
  request,
  projects,
  getTenantName,
  getUnitNumber
}: ServiceRequestDetailsModalProps) => {
  const updateRequest = useUpdateServiceRequest();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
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
      case 'cancelled':
        return 'בוטל';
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

  const getCategoryDisplayName = (category: string) => {
    const categoryMap: { [key: string]: string } = {
      'electricity': 'חשמל',
      'plumbing': 'אינסטלציה',
      'hvac': 'מיזוג אוויר',
      'gas': 'גז',
      'dampness': 'רטיבות',
      'windows': 'חלונות',
      'doors': 'דלתות',
      'cleaning': 'ניקיון',
      'painting': 'צביעה',
      'other': 'אחר'
    };
    return categoryMap[category] || category;
  };

  const handleStatusChange = (newStatus: string) => {
    const updates: any = { status: newStatus as Database['public']['Enums']['service_request_status'] };
    if (newStatus === 'completed') {
      updates.completed_at = new Date().toISOString();
    }
    
    updateRequest.mutate({
      id: request.id,
      updates
    });
  };

  const handlePriorityChange = (newPriority: string) => {
    updateRequest.mutate({
      id: request.id,
      updates: { priority: newPriority as Database['public']['Enums']['service_request_priority'] }
    });
  };

  const project = projects.find(p => p.id === request.project_id);
  const tenantName = getTenantName(request.tenant_id);
  const unitNumber = getUnitNumber(request.tenant_id, request.project_id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-lg border border-gray-200 p-6" dir="rtl">
        <DialogHeader className="text-right border-b border-gray-100 pb-4 mb-4">
          <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3 justify-end">
            <span>פרטי בקשת שירות</span>
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-clipboard-list text-white text-lg"></i>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-7">
          {/* Status and Priority Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-right">
              <label className="text-sm font-semibold text-gray-700 block mb-2">סטטוס</label>
              <Select
                value={request.status || 'pending'}
                onValueChange={handleStatusChange}
                disabled={updateRequest.isPending}
                dir="rtl"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="bottom">
                  <SelectItem value="pending">ממתין</SelectItem>
                  <SelectItem value="in_progress">בטיפול</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                  <SelectItem value="cancelled">בוטל</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="text-right">
              <label className="text-sm font-semibold text-gray-700 block mb-2">עדיפות</label>
              <Select
                value={request.priority || 'medium'}
                onValueChange={handlePriorityChange}
                disabled={updateRequest.isPending}
                dir="rtl"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="bottom">
                  <SelectItem value="urgent">דחוף</SelectItem>
                  <SelectItem value="high">גבוה</SelectItem>
                  <SelectItem value="medium">בינוני</SelectItem>
                  <SelectItem value="low">נמוך</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status and Priority Display */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-right">
              <label className="text-xs font-medium text-gray-500 block mb-1">סטטוס נוכחי</label>
              <Badge className={`${getStatusColor(request.status || 'pending')} border font-semibold px-3 py-1 text-sm`}>{getStatusText(request.status || 'pending')}</Badge>
            </div>
            <div className="text-right">
              <label className="text-xs font-medium text-gray-500 block mb-1">עדיפות נוכחית</label>
              <Badge className={`${getPriorityColor(request.priority || 'medium')} border font-semibold px-3 py-1 text-sm`}>{getPriorityText(request.priority || 'medium')}</Badge>
            </div>
          </div>

          <hr className="my-2 border-gray-200" />

          {/* Tenant and Project Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg text-right border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 justify-end">
                <span>פרטי דייר</span>
                <i className="fas fa-user text-gray-600"></i>
              </h3>
              <p className="text-gray-800 font-medium">{tenantName}</p>
              <p className="text-xs text-gray-500">דירה {unitNumber || 'לא צוין'}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-right border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 justify-end">
                <span>פרויקט</span>
                <i className="fas fa-building text-gray-600"></i>
              </h3>
              <p className="text-gray-800 font-medium">{project?.name || 'לא צוין'}</p>
            </div>
          </div>

          <hr className="my-2 border-gray-200" />

          {/* Request Details */}
          <div className="space-y-4">
            <div className="text-right">
              <label className="text-sm font-semibold text-gray-700 block mb-2">נושא הבקשה</label>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-gray-900 font-medium">{request.title}</p>
              </div>
            </div>
            <div className="text-right">
              <label className="text-sm font-semibold text-gray-700 block mb-2">קטגוריה</label>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-gray-900 font-medium">{getCategoryDisplayName(request.category)}</p>
              </div>
            </div>
            <div className="text-right">
              <label className="text-sm font-semibold text-gray-700 block mb-2">תיאור מפורט</label>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-gray-900 leading-relaxed">{request.description || 'לא צוין תיאור'}</p>
              </div>
            </div>
          </div>

          {/* Image if available */}
          {request.image_url && (
            <div className="text-right">
              <label className="text-sm font-semibold text-gray-700 block mb-2">תמונה מצורפת</label>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <img 
                  src={request.image_url} 
                  alt="תמונת הפנייה" 
                  className="max-w-full h-auto rounded-lg max-h-64"
                />
              </div>
            </div>
          )}

          {/* Date Information */}
          <div className="bg-blue-50 p-4 rounded-lg text-right border border-blue-100">
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2 justify-end">
              <span>תאריך יצירה</span>
              <i className="fas fa-calendar text-blue-600"></i>
            </h3>
            <p className="text-gray-800 font-medium">
              {request.created_at ? new Date(request.created_at).toLocaleDateString('he-IL', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }) : 'לא ידוע'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-gray-300 hover:bg-gray-50 font-semibold"
            >
              <i className="fas fa-times ml-2"></i>
              סגור
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestDetailsModal;
