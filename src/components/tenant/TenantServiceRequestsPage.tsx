
import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenantServiceRequests } from '@/hooks/useTenantServiceRequests';
import ServiceRequestCard from './service-requests/ServiceRequestCard';
import TenantServiceRequestsStats from './service-requests/TenantServiceRequestsStats';
import TenantServiceRequestsHeader from './service-requests/TenantServiceRequestsHeader';
import TenantServiceRequestsFilters from './service-requests/TenantServiceRequestsFilters';
import MessageToContractorDialog from './service-requests/MessageToContractorDialog';
import TenantServiceRequestResponsesModal from './service-requests/TenantServiceRequestResponsesModal';

const TenantServiceRequestsPage = () => {
  const { user } = useAuth();
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showResponsesModal, setShowResponsesModal] = useState(false);
  const [responsesRequestId, setResponsesRequestId] = useState<string | null>(null);

  const {
    data: serviceRequests = [],
    isLoading,
    error,
    refetch
  } = useTenantServiceRequests(user?.id);

  const filteredRequests = useMemo(() => {
    return serviceRequests.filter(request => {
      const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
      const matchesSearch = !searchTerm || 
        request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesStatus && matchesSearch;
    });
  }, [serviceRequests, statusFilter, searchTerm]);

  const stats = useMemo(() => {
    const total = serviceRequests.length;
    const pending = serviceRequests.filter(r => r.status === 'pending').length;
    const inProgress = serviceRequests.filter(r => r.status === 'in_progress').length;
    const completed = serviceRequests.filter(r => r.status === 'completed').length;
    const highPriority = serviceRequests.filter(r => r.priority === 'high' || r.priority === 'urgent').length;

    return {
      total,
      pending,
      inProgress,
      completed,
      highPriority
    };
  }, [serviceRequests]);

  const handleOpenResponses = (requestId: string) => {
    setResponsesRequestId(requestId);
    setShowResponsesModal(true);
  };

  const handleCloseResponses = () => {
    setShowResponsesModal(false);
    setResponsesRequestId(null);
  };

  const handleRequestCreated = () => {
    // Trigger refetch when a new request is created
    refetch();
  };

  const selectedRequest = responsesRequestId ? serviceRequests.find(r => r.id === responsesRequestId) : null;

  if (isLoading) {
    return (
      <div className="p-6" dir="rtl">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">טוען בקשות שירות...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6" dir="rtl">
        <div className="text-center">
          <p className="text-red-600">שגיאה בטעינת בקשות השירות</p>
          <button 
            onClick={() => refetch()}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            נסה שוב
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      <TenantServiceRequestsHeader onOpenMessageDialog={() => setShowMessageDialog(true)} />
      
      <TenantServiceRequestsStats stats={stats} />
      
      <TenantServiceRequestsFilters
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">לא נמצאו בקשות שירות</p>
            <p className="text-gray-400 mt-2">
              {statusFilter !== 'all' || searchTerm 
                ? 'נסה לשנות את הסינון או החיפוש'
                : 'הפניות שלך יופיעו כאן'}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <ServiceRequestCard 
              key={request.id} 
              request={request} 
              onOpenResponses={handleOpenResponses}
            />
          ))
        )}
      </div>

      <MessageToContractorDialog
        open={showMessageDialog}
        onOpenChange={setShowMessageDialog}
        onRequestCreated={handleRequestCreated}
      />

      {selectedRequest && (
        <TenantServiceRequestResponsesModal
          open={showResponsesModal}
          onOpenChange={handleCloseResponses}
          serviceRequestId={responsesRequestId!}
          serviceRequestTitle={selectedRequest.title}
        />
      )}
    </div>
  );
};

export default TenantServiceRequestsPage;
