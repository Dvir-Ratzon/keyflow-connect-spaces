
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar, User, MapPin } from 'lucide-react';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Database } from '@/integrations/supabase/types';

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  tenant_id: string;
  project_id: string;
  category: string;
  image_url?: string;
}

interface ServiceRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequest | null;
  projects: Array<{ id: string; name: string; address: string }>;
  getTenantName: (tenantId: string) => string;
  getUnitNumber: (tenantId: string, projectId: string) => string;
}

const ServiceRequestModal = ({
  isOpen,
  onClose,
  request,
  projects,
  getTenantName,
  getUnitNumber,
}: ServiceRequestModalProps) => {
  const updateRequest = useUpdateServiceRequest();

  if (!request) return null;

  const statusInfo = getStatusInfo(request.status);
  const project = projects.find(p => p.id === request.project_id);
  const tenantName = getTenantName(request.tenant_id);
  const unitNumber = getUnitNumber(request.tenant_id, request.project_id);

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

  // Helper function to get category display name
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">פרטי פנייה</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 p-1">
          <div className="flex items-start justify-between">
            <div className="text-right flex-1">
              <h3 className="text-lg font-semibold mb-2">{request.title}</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{request.description}</p>
            </div>
            <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-right">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                <span className="font-medium">דייר:</span> {tenantName}
                {unitNumber !== 'לא צוין' && ` (דירה ${unitNumber})`}
              </span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                <span className="font-medium">פרויקט:</span> {project?.name || 'לא ידוע'}
              </span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                <span className="font-medium">נוצר:</span> {formatDateTime(request.created_at)}
              </span>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Badge className={getPriorityColor(request.priority)}>
              {getPriorityName(request.priority)}
            </Badge>
            <Badge variant="outline">
              {getCategoryDisplayName(request.category)}
            </Badge>
          </div>

          {request.image_url && (
            <div>
              <img 
                src={request.image_url} 
                alt="תמונת הפנייה" 
                className="max-w-full h-auto rounded-lg border max-h-64"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-2">
              <label className="text-sm font-medium text-right block">סטטוס</label>
              <Select
                value={request.status}
                onValueChange={handleStatusChange}
                disabled={updateRequest.isPending}
                dir="rtl"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">ממתין</SelectItem>
                  <SelectItem value="in_progress">בטיפול</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                  <SelectItem value="cancelled">בוטל</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-right block">עדיפות</label>
              <Select
                value={request.priority}
                onValueChange={handlePriorityChange}
                disabled={updateRequest.isPending}
                dir="rtl"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="urgent">דחופה</SelectItem>
                  <SelectItem value="high">גבוהה</SelectItem>
                  <SelectItem value="medium">בינונית</SelectItem>
                  <SelectItem value="low">נמוכה</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              סגור
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestModal;
