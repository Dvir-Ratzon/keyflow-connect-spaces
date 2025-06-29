
import React from 'react';
import ServiceRequestDetailsModal from './ServiceRequestDetailsModal';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

interface ServiceRequestsModalManagerProps {
  showDetailsModal: boolean;
  selectedRequestId: string | null;
  serviceRequests: ServiceRequest[];
  projects: Array<{ id: string; name: string; address: string }>;
  getTenantName: (tenantId: string) => string;
  getUnitNumber: (tenantId: string, projectId: string) => string;
  onClose: () => void;
}

const ServiceRequestsModalManager = ({
  showDetailsModal,
  selectedRequestId,
  serviceRequests,
  projects,
  getTenantName,
  getUnitNumber,
  onClose
}: ServiceRequestsModalManagerProps) => {
  if (!showDetailsModal || !selectedRequestId) {
    return null;
  }

  const selectedRequest = serviceRequests.find(req => req.id === selectedRequestId);
  
  if (!selectedRequest) {
    return null;
  }

  return (
    <ServiceRequestDetailsModal
      isOpen={showDetailsModal}
      onClose={onClose}
      request={selectedRequest}
      projects={projects}
      getTenantName={getTenantName}
      getUnitNumber={getUnitNumber}
    />
  );
};

export default ServiceRequestsModalManager;
