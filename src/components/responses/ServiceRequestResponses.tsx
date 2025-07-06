
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';
import { useServiceRequestResponses } from '@/hooks/useServiceRequestResponses';
import ResponsesList from './ResponsesList';
import ResponseForm from './ResponseForm';

interface ServiceRequestResponsesProps {
  serviceRequestId: string;
  title?: string;
}

const ServiceRequestResponses = ({ serviceRequestId, title }: ServiceRequestResponsesProps) => {
  const { data, isLoading, refetch } = useServiceRequestResponses(serviceRequestId);

  const responses = data?.responses || [];

  const handleResponseAdded = () => {
    refetch();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-right flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            תגובות לפנייה
            {title && (
              <span className="text-sm font-normal text-gray-600">
                - {title}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600 text-right mb-4">
            {responses.length === 0 ? 'אין תגובות' : `${responses.length} תגובות`}
          </div>
          
          <ResponsesList responses={responses} isLoading={isLoading} />
        </CardContent>
      </Card>

      <ResponseForm 
        serviceRequestId={serviceRequestId} 
        onResponseAdded={handleResponseAdded}
      />
    </div>
  );
};

export default ServiceRequestResponses;
