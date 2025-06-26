
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, MapPin, User, MessageSquare } from 'lucide-react';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import ServiceRequestResponses from '@/components/responses/ServiceRequestResponses';

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  tenant_id: string;
  project_id: string;
  category_id: string;
  image_url?: string;
  response_count?: number;
  last_response_at?: string;
}

interface ServiceRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: ServiceRequest | null;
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
  getUnitNumber,
}: ServiceRequestDetailsModalProps) => {
  const { data: categories = [] } = useServiceCategories();

  if (!request) return null;

  const statusInfo = getStatusInfo(request.status);
  const project = projects.find(p => p.id === request.project_id);
  const category = categories.find(c => c.id === request.category_id);
  const tenantName = getTenantName(request.tenant_id);
  const unitNumber = getUnitNumber(request.tenant_id, request.project_id);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right text-xl">פרטי פנייה</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-6 p-1">
          {/* Request Details Card */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="text-right flex-1">
                  <h3 className="text-lg font-semibold mb-2">{request.title}</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{request.description}</p>
                </div>
                <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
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

                <div className="flex items-center gap-2 text-right">
                  <MessageSquare className="w-4 h-4 text-gray-500" />
                  <span className="text-sm">
                    <span className="font-medium">תגובות:</span> {request.response_count || 0}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap pt-2">
                <Badge className={getPriorityColor(request.priority)}>
                  {getPriorityName(request.priority)}
                </Badge>
                {category && (
                  <Badge 
                    variant="outline"
                    style={{ borderColor: category.color, color: category.color }}
                  >
                    {category.icon} {category.name}
                  </Badge>
                )}
              </div>

              {request.image_url && (
                <div className="pt-4">
                  <img 
                    src={request.image_url} 
                    alt="תמונת הפנייה" 
                    className="max-w-full h-auto rounded-lg border max-h-64"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Responses Section */}
          <ServiceRequestResponses 
            serviceRequestId={request.id}
            title={request.title}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestDetailsModal;
