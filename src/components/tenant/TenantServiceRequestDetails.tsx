
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, DollarSign, FileText, Clock } from 'lucide-react';
import { getStatusInfo, getPriorityName, getPriorityColor, formatDateTime } from '@/lib/serviceRequestUtils';

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  estimated_completion_date?: string;
  actual_completion_date?: string;
  cost_estimate?: number;
  actual_cost?: number;
  tenant_notes?: string;
  service_categories?: {
    name: string;
    icon: string;
    color: string;
  };
  project?: {
    name: string;
    address: string;
  };
}

interface TenantServiceRequestDetailsProps {
  request: ServiceRequest;
}

const TenantServiceRequestDetails = ({ request }: TenantServiceRequestDetailsProps) => {
  const statusInfo = getStatusInfo(request.status);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="text-right">
            <CardTitle className="text-lg">{request.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {request.project?.name} - {request.project?.address}
            </p>
          </div>
          <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Badge className={getPriorityColor(request.priority)}>
              {getPriorityName(request.priority)}
            </Badge>
            {request.service_categories && (
              <Badge 
                variant="outline"
                style={{ 
                  borderColor: request.service_categories.color, 
                  color: request.service_categories.color 
                }}
              >
                {request.service_categories.icon} {request.service_categories.name}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>נוצר: {formatDateTime(request.created_at)}</span>
          </div>

          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm whitespace-pre-wrap">
              {request.description || "ללא תיאור"}
            </p>
          </div>

          {/* Timeline and Cost Information */}
          {(request.estimated_completion_date || request.actual_completion_date || 
            request.cost_estimate || request.actual_cost) && (
            <>
              <Separator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {request.estimated_completion_date && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <div>
                      <span className="font-medium">תאריך סיום משוער:</span>
                      <div>{new Date(request.estimated_completion_date).toLocaleDateString('he-IL')}</div>
                    </div>
                  </div>
                )}

                {request.actual_completion_date && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-green-500" />
                    <div>
                      <span className="font-medium">הושלם בתאריך:</span>
                      <div>{new Date(request.actual_completion_date).toLocaleDateString('he-IL')}</div>
                    </div>
                  </div>
                )}

                {request.cost_estimate && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-blue-500" />
                    <div>
                      <span className="font-medium">הערכת עלות:</span>
                      <div>₪{request.cost_estimate.toLocaleString('he-IL')}</div>
                    </div>
                  </div>
                )}

                {request.actual_cost && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <div>
                      <span className="font-medium">עלות בפועל:</span>
                      <div>₪{request.actual_cost.toLocaleString('he-IL')}</div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Tenant Notes */}
          {request.tenant_notes && (
            <>
              <Separator />
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-blue-800">הערות מהקבלן:</span>
                </div>
                <p className="text-sm text-blue-700 whitespace-pre-wrap">
                  {request.tenant_notes}
                </p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TenantServiceRequestDetails;
