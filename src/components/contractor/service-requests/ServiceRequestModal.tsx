
import React, { memo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { FileText, User, Hash, MessageSquare, Tag, Clock, CalendarDays, Info, MapPin, Mail, Phone, X } from 'lucide-react';
import { getStatusInfo, getPriorityInfo, formatDate } from '@/lib/statusUtils';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

interface ServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequest | null;
  getTenantName: (tenantId: string) => string;
}

const ServiceRequestModal = memo(({
  isOpen,
  onClose,
  request,
  getTenantName
}: ServiceRequestModalProps) => {
  if (!request) return null;

  const getStatusBadge = (status: string) => {
    const info = getStatusInfo(status);
    return (
      <span className={`${info.bgColor} border border-gray-200 font-medium px-3 py-1 text-sm rounded-full flex items-center gap-1 w-fit`}>
        {info.label}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const info = getPriorityInfo(priority);
    return (
      <span className={`${info.bgColor} border border-gray-200 font-medium px-3 py-1 text-sm rounded-full flex items-center gap-1 w-fit`}>
        <Tag className="w-3 h-3" />
        {info.label}
      </span>
    );
  };

  const getCategoryName = (categoryId: string) => {
    // For now, return a placeholder - this will be properly handled with service_categories data
    return request.service_categories?.name || 'לא ידוע';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-8" dir="rtl">
        <DialogHeader className="border-b border-gray-200 pb-6 mb-6">
          <DialogTitle className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <FileText className="text-white w-5 h-5" />
            </div>
            פרטי בקשת שירות
          </DialogTitle>
          <p className="text-gray-500 text-right mt-2 text-lg">צפה בפרטים המלאים של בקשת השירות.</p>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <User className="w-4 h-4" />
                דייר
              </h3>
              <p className="text-gray-900 text-base font-medium">{getTenantName(request.tenant_id)}</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <Hash className="w-4 h-4" />
                דירה
              </h3>
              <p className="text-gray-900 text-base font-medium">דירה {request.project_id?.slice(-2) || '—'}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
              <FileText className="w-4 h-4" />
              נושא
            </h3>
            <p className="text-gray-900 text-base font-medium">{request.title}</p>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              תיאור
            </h3>
            <p className="text-gray-900 text-base leading-relaxed">
              {request.description || 'אין תיאור'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <Tag className="w-4 h-4" />
                עדיפות
              </h3>
              <div className="mt-1">
                {getPriorityBadge(request.priority || 'medium')}
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <Clock className="w-4 h-4" />
                סטטוס
              </h3>
              <div className="mt-1">
                {getStatusBadge(request.status || 'pending')}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <CalendarDays className="w-4 h-4" />
                תאריך יצירה
              </h3>
              <p className="text-gray-900 text-base font-medium">{formatDate(request.created_at || '')}</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg flex items-center gap-2">
                <User className="w-4 h-4" />
                קטגוריה
              </h3>
              <p className="text-gray-900 text-base font-medium">{getCategoryName(request.category_id)}</p>
            </div>
          </div>

          {request.image_url && (
            <div className="space-y-2">
              <h3 className="text-right font-bold text-gray-900 text-lg">תמונה</h3>
              <img 
                src={request.image_url} 
                alt="תמונת הבקשה" 
                className="mt-2 max-w-full h-auto rounded-lg border max-h-64"
              />
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-start pt-6 border-t border-gray-200 mt-8">
          <Button 
            onClick={onClose}
            className="px-8 h-12 border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 text-lg rounded-lg flex items-center justify-center gap-2"
            variant="outline"
          >
            <X className="w-5 h-5 ml-2" />
            סגור
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

ServiceRequestModal.displayName = 'ServiceRequestModal';

export default ServiceRequestModal;
