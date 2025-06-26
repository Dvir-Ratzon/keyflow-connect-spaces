
import React from 'react';
import ServiceRequestDetailsModal from './ServiceRequestDetailsModal';

interface ServiceRequest {
  id: string;
  tenant_id: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  assigned_to: string;
  category_id: string;
  completed_at: string;
  contractor_id: string;
  image_url: string;
  updated_at: string;
  service_categories?: {
    id: string;
    name: string;
    icon?: string;
    color?: string;
  };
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

  // Ensure priority is one of the allowed values
  const validatePriority = (priority: string): "low" | "medium" | "high" | "urgent" => {
    if (priority === "low" || priority === "medium" || priority === "high" || priority === "urgent") {
      return priority;
    }
    return "medium"; // default fallback
  };

  // Ensure status is one of the allowed values
  const validateStatus = (status: string): "pending" | "in_progress" | "completed" | "cancelled" => {
    if (status === "pending" || status === "in_progress" || status === "completed" || status === "cancelled") {
      return status;
    }
    return "pending"; // default fallback
  };

  // Create a properly formatted request object with defaults for missing values
  const formattedRequest = {
    id: selectedRequest.id,
    tenant_id: selectedRequest.tenant_id,
    project_id: selectedRequest.project_id,
    title: selectedRequest.title,
    description: selectedRequest.description,
    status: validateStatus(selectedRequest.status || 'pending'),
    priority: validatePriority(selectedRequest.priority || 'medium'),
    created_at: selectedRequest.created_at || new Date().toISOString(),
    assigned_to: selectedRequest.assigned_to || '',
    category_id: selectedRequest.category_id || '',
    completed_at: selectedRequest.completed_at || '',
    contractor_id: selectedRequest.contractor_id || '',
    image_url: selectedRequest.image_url || '',
    updated_at: selectedRequest.updated_at || new Date().toISOString(),
    service_categories: selectedRequest.service_categories
  };

  return (
    <ServiceRequestDetailsModal
      isOpen={showDetailsModal}
      onClose={onClose}
      request={formattedRequest}
      tenantName={tenantName}
      unitNumber={unitNumber}
      projectName={projectName}
    />
  );
};

export default ServiceRequestsModalManager;
