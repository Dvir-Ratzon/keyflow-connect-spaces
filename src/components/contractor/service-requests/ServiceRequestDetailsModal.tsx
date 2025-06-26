
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar, MapPin, User, MessageSquare, DollarSign, Clock, FileText } from 'lucide-react';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';
import { useServiceCategories } from '@/hooks/useServiceCategories';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import ServiceRequestResponses from '@/components/responses/ServiceRequestResponses';
import { useState } from 'react';
import { toast } from 'sonner';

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
  estimated_completion_date?: string;
  actual_completion_date?: string;
  cost_estimate?: number;
  actual_cost?: number;
  internal_notes?: string;
  tenant_notes?: string;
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
  const updateRequest = useUpdateServiceRequest();
  
  const [estimatedDate, setEstimatedDate] = useState('');
  const [actualDate, setActualDate] = useState('');
  const [costEstimate, setCostEstimate] = useState('');
  const [actualCost, setActualCost] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [tenantNotes, setTenantNotes] = useState('');

  if (!request) return null;

  const statusInfo = getStatusInfo(request.status);
  const project = projects.find(p => p.id === request.project_id);
  const category = categories.find(c => c.id === request.category_id);
  const tenantName = getTenantName(request.tenant_id);
  const unitNumber = getUnitNumber(request.tenant_id, request.project_id);

  const handleSaveEstimates = async () => {
    try {
      const updates: any = {};
      
      if (estimatedDate) updates.estimated_completion_date = estimatedDate;
      if (actualDate) updates.actual_completion_date = actualDate;
      if (costEstimate) updates.cost_estimate = parseFloat(costEstimate);
      if (actualCost) updates.actual_cost = parseFloat(actualCost);
      if (internalNotes) updates.internal_notes = internalNotes;
      if (tenantNotes) updates.tenant_notes = tenantNotes;

      if (Object.keys(updates).length > 0) {
        await updateRequest.mutateAsync({
          id: request.id,
          updates
        });
        toast.success('הפרטים עודכנו בהצלחה');
      }
    } catch (error) {
      toast.error('שגיאה בעדכון הפרטים');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right text-xl">פרטי פנייה מפורטים</DialogTitle>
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

          {/* Cost and Timeline Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-right flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                ניהול עלויות ולוחות זמנים
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-right">תאריך סיום משוער</Label>
                  <Input
                    type="date"
                    value={estimatedDate || request.estimated_completion_date || ''}
                    onChange={(e) => setEstimatedDate(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-right">תאריך סיום בפועל</Label>
                  <Input
                    type="date"
                    value={actualDate || request.actual_completion_date || ''}
                    onChange={(e) => setActualDate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-right">הערכת עלות (₪)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={costEstimate || request.cost_estimate || ''}
                    onChange={(e) => setCostEstimate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-right">עלות בפועל (₪)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={actualCost || request.actual_cost || ''}
                    onChange={(e) => setActualCost(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-right flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    הערות פנימיות (לקבלן בלבד)
                  </Label>
                  <Textarea
                    placeholder="הערות פנימיות לקבלן..."
                    value={internalNotes || request.internal_notes || ''}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    className="min-h-[80px]"
                    dir="rtl"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-right flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    הערות לדייר
                  </Label>
                  <Textarea
                    placeholder="הערות גלויות לדייר..."
                    value={tenantNotes || request.tenant_notes || ''}
                    onChange={(e) => setTenantNotes(e.target.value)}
                    className="min-h-[80px]"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveEstimates} disabled={updateRequest.isPending}>
                  <Clock className="w-4 h-4 ml-2" />
                  {updateRequest.isPending ? 'שומר...' : 'שמור עדכונים'}
                </Button>
              </div>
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
