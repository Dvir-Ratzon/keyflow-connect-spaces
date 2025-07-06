
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus } from 'lucide-react';
import ServiceRequestCard from './ServiceRequestCard';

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

interface ServiceRequestsListProps {
  requests: ServiceRequest[];
  totalRequests: number;
  onOpenMessageDialog: () => void;
  onOpenResponses: (requestId: string) => void;
}

const ServiceRequestsList = ({ 
  requests, 
  totalRequests, 
  onOpenMessageDialog,
  onOpenResponses 
}: ServiceRequestsListProps) => {
  if (requests.length === 0) {
    return (
      <Card className="bg-white shadow-sm border border-gray-100">
        <CardContent className="p-12 text-center">
          <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold mb-2">
            {totalRequests === 0 ? 'אין פניות שירות עדיין' : 'לא נמצאו פניות מתאימות'}
          </h3>
          <p className="text-gray-600 mb-6">
            {totalRequests === 0 
              ? 'צור את הפנייה הראשונה שלך' 
              : 'נסה לשנות את פרמטרי החיפוש'
            }
          </p>
          {totalRequests === 0 && (
            <Button 
              onClick={onOpenMessageDialog} 
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="h-4 w-4 ml-2" />
              הודעה חדשה לקבלן
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 overflow-x-auto">
      {requests.map((request) => (
        <ServiceRequestCard 
          key={request.id} 
          request={request} 
          onOpenResponses={onOpenResponses}
        />
      ))}
    </div>
  );
};

export default ServiceRequestsList;
