
import React from 'react';
import ContractorServiceRequestCard from './ContractorServiceRequestCard';

interface ServiceRequestFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
}

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  created_at: string;
  updated_at: string;
  tenant_id: string;
  project_id: string;
  service_request_files?: ServiceRequestFile[];
}

interface ContractorServiceRequestsListProps {
  requests: ServiceRequest[];
  getTenantName: (tenantId: string) => string;
  getUnitNumber: (tenantId: string, projectId: string) => string;
  onRequestUpdate: () => void;
  onViewDetails: (requestId: string) => void;
}

const ContractorServiceRequestsList = ({
  requests,
  getTenantName,
  getUnitNumber,
  onRequestUpdate,
  onViewDetails
}: ContractorServiceRequestsListProps) => {
  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
        <div className="flex flex-col items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-gray-900">לא נמצאו בקשות</h3>
            <p className="text-gray-500 max-w-md">
              לא נמצאו בקשות התואמות את החיפוש או הסינון שלך. נסה לשנות את הקריטריונים או לנקות את הפילטרים.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {requests.map((request) => (
        <ContractorServiceRequestCard
          key={request.id}
          request={request}
          tenantName={getTenantName(request.tenant_id)}
          unitNumber={getUnitNumber(request.tenant_id, request.project_id)}
          onRequestUpdate={onRequestUpdate}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
};

export default ContractorServiceRequestsList;
