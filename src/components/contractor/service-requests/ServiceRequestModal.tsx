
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
import { FileText } from 'lucide-react';
import { getStatusInfo, getPriorityInfo, getCategoryName, formatDate } from '@/lib/statusUtils';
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
      <Badge className={`${info.bgColor} border-0 text-xs font-medium px-2 py-1 rounded-md`}>
        {info.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const info = getPriorityInfo(priority);
    return (
      <Badge className={`${info.bgColor} border-0 text-xs font-medium px-2 py-1 rounded-md`}>
        {info.label}
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-right flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            פרטי בקשת שירות
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">כותרת</Label>
              <p className="text-gray-900 mt-1">{request.title}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">דייר</Label>
              <p className="text-gray-900 mt-1">{getTenantName(request.tenant_id)}</p>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700">תיאור</Label>
            <p className="text-gray-900 mt-1 whitespace-pre-wrap">
              {request.description || 'אין תיאור'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-700">סטטוס</Label>
              <div className="mt-1">
                {getStatusBadge(request.status || 'pending')}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">עדיפות</Label>
              <div className="mt-1">
                {getPriorityBadge(request.priority || 'medium')}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700">קטגוריה</Label>
              <p className="text-gray-900 mt-1">{getCategoryName(request.category)}</p>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700">תאריך יצירה</Label>
            <p className="text-gray-900 mt-1">{formatDate(request.created_at || '')}</p>
          </div>

          {request.image_url && (
            <div>
              <Label className="text-sm font-medium text-gray-700">תמונה</Label>
              <img 
                src={request.image_url} 
                alt="תמונת הבקשה" 
                className="mt-2 max-w-full h-auto rounded-lg border max-h-64"
              />
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2 mt-6">
          <Button variant="outline" onClick={onClose}>
            סגור
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

ServiceRequestModal.displayName = 'ServiceRequestModal';

export default ServiceRequestModal;
