
import React from 'react';
import ServiceRequestDetailsModal from './ServiceRequestDetailsModal';

interface ServiceRequest {
  id: string;
  tenant_id: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  priority?: string;
  created_at?: string;
  assigned_to?: string;
  category?: string;
  completed_at?: string;
  contractor_id?: string;
  image_url?: string;
  updated_at?: string;
}

interface ServiceRequestsModalManagerProps {
  showDetailsModal: boolean;
  selectedRequestId: string | null;
  serviceRequests: ServiceRequest[];
  projects: Array<{ id: string; name: string }>;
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

  const tenantName = getTenantName(selectedRequest.tenant_id);
  const unitNumber = getUnitNumber(selectedRequest.tenant_id, selectedRequest.project_id);
  const projectName = projects.find(p => p.id === selectedRequest.project_id)?.name || '';

  return (
    <ServiceRequestDetailsModal
      isOpen={showDetailsModal}
      onClose={onClose}
      request={selectedRequest}
      tenantName={tenantName}
      unitNumber={unitNumber}
      projectName={projectName}
    />
  );
};

export default ServiceRequestsModalManager;
