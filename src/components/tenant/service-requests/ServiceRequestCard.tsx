
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock } from 'lucide-react';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';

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

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  created_at: string;
  updated_at: string;
  project?: {
    name: string;
  };
}

interface ServiceRequestCardProps {
  request: ServiceRequest;
}

const ServiceRequestCard = ({ request }: ServiceRequestCardProps) => {
  const statusInfo = getStatusInfo(request.status);

  return (
    <Card className="bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="text-right">
            <h3 className="text-xl font-semibold mb-1">{request.title}</h3>
            <p className="text-sm text-gray-600">{request.project?.name}</p>
          </div>
          <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
        </div>

        <div className="flex gap-2 mb-4">
          <Badge className={getPriorityColor(request.priority)}>
            {getPriorityName(request.priority)}
          </Badge>
          <Badge variant="outline">
            {getCategoryDisplayName(request.category)}
          </Badge>
        </div>

        <p className="text-gray-700 mb-4 line-clamp-2">{request.description}</p>

        <div className="flex items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>נוצר: {formatDateTime(request.created_at)}</span>
          </div>
          {request.updated_at !== request.created_at && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>עודכן: {formatDateTime(request.updated_at)}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceRequestCard;
