
import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import ServiceRequestStats from './service-requests/ServiceRequestStats';
import ServiceRequestFilters from './service-requests/ServiceRequestFilters';
import ContractorServiceRequestsTable from './service-requests/ContractorServiceRequestsTable';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import ServiceRequestsPageHeader from './service-requests/ServiceRequestsPageHeader';
import ServiceRequestsModalManager from './service-requests/ServiceRequestsModalManager';
import ServiceRequestResponsesModal from './service-requests/ServiceRequestResponsesModal';

const ContractorServiceRequestsPage = () => {
  const { user, profile } = useAuth();
  const [selectedProject, setSelectedProject] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showResponsesModal, setShowResponsesModal] = useState(false);
  const [responsesRequestId, setResponsesRequestId] = useState<string | null>(null);

  const requestsPerPage = 10;

  const { 
    serviceRequests, 
    projects, 
    getTenantName, 
    getUnitNumber, 
    stats,
    isLoading,
    refetch,
    profilesLoading
  } = useOptimizedServiceRequests(user?.id, selectedProject);

  const projectsWithAll = useMemo(() => [
    { id: 'all', name: 'כל הפרוייקטים' },
    ...projects
  ], [projects]);

  // Filter and sort requests
  const filteredAndSortedRequests = useMemo(() => {
    const filtered = serviceRequests.filter(request => {
      if (statusFilter !== 'all' && request.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && request.priority !== priorityFilter) return false;
      
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const tenantName = getTenantName(request.tenant_id);
        const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
        const projectName = projects.find(p => p.id === request.project_id)?.name || '';
        const categoryName = request.category || '';

        const searchableText = [
          request.title,
          request.description,
          tenantName,
          unitNumber,
          projectName,
          categoryName
        ].join(' ').toLowerCase();

        if (!searchableText.includes(searchLower)) return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      switch (sortOrder) {
        case 'newest':
          return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
        case 'oldest':
          return new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime();
        case 'priority': {
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          return (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) - 
                 (priorityOrder[a.priority as keyof typeof priorityOrder] || 0);
        }
        case 'tenant':
          return getTenantName(a.tenant_id).localeCompare(getTenantName(b.tenant_id), 'he');
        default:
          return 0;
      }
    });
  }, [serviceRequests, statusFilter, priorityFilter, searchTerm, sortOrder, getTenantName, getUnitNumber, projects]);

  const handleViewRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedRequestId(null);
  };

  const handleOpenResponses = (requestId: string) => {
    setResponsesRequestId(requestId);
    setShowResponsesModal(true);
  };

  const handleCloseResponses = () => {
    setShowResponsesModal(false);
    setResponsesRequestId(null);
  };

  // Show loading state while any data is loading
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6" dir="rtl">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">
              {profilesLoading ? 'טוען פרטי דיירים...' : 'טוען בקשות שירות...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const contractorName = profile?.full_name || profile?.company_name || profile?.email?.split('@')[0] || 'קבלן';

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedRequests.length / requestsPerPage);
  const currentRequests = filteredAndSortedRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const selectedRequest = responsesRequestId ? serviceRequests.find(r => r.id === responsesRequestId) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6" dir="rtl">
      
      {/* Page Header */}
      <ServiceRequestsPageHeader
        contractorName={contractorName}
        totalRequests={filteredAndSortedRequests.length}
        selectedProject={selectedProject}
        setSelectedProject={setSelectedProject}
        projects={projects}
      />

      {/* Statistics Cards */}
      <div className="mt-6">
        <ServiceRequestStats
          total={stats.total}
          pending={stats.pending}
          in_progress={stats.in_progress}
          completed={stats.completed}
        />
      </div>

      {/* Filters */}
      <ServiceRequestFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
      />

      {/* Service Requests Table */}
      <div className="mt-6">
        {/* Show loading indicator specifically for profiles if needed */}
        {profilesLoading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin ml-2"></div>
              <span className="text-blue-800 text-sm">טוען פרטי דיירים...</span>
            </div>
          </div>
        )}
        
        <ContractorServiceRequestsTable
          requests={currentRequests}
          getTenantName={getTenantName}
          getUnitNumber={getUnitNumber}
          onRequestUpdate={refetch}
          onViewDetails={handleViewRequest}
          onOpenResponses={handleOpenResponses}
        />
      </div>

      {/* Pagination */}
      <ServiceRequestsPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Service Request Details Modal */}
      <ServiceRequestsModalManager
        showDetailsModal={showDetailsModal}
        selectedRequestId={selectedRequestId}
        serviceRequests={serviceRequests}
        projects={projects}
        getTenantName={getTenantName}
        getUnitNumber={getUnitNumber}
        onClose={handleCloseModal}
      />

      {/* Service Request Responses Modal */}
      {selectedRequest && (
        <ServiceRequestResponsesModal
          open={showResponsesModal}
          onOpenChange={handleCloseResponses}
          serviceRequestId={responsesRequestId!}
          serviceRequestTitle={selectedRequest.title}
        />
      )}

    </div>
  );
};

export default ContractorServiceRequestsPage;
