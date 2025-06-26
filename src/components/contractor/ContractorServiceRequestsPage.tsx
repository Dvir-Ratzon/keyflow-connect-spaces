
import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import ServiceRequestStats from './service-requests/ServiceRequestStats';
import ServiceRequestFilters from './service-requests/ServiceRequestFilters';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import ServiceRequestsPageHeader from './service-requests/ServiceRequestsPageHeader';
import ServiceRequestsModalManager from './service-requests/ServiceRequestsModalManager';

const ContractorServiceRequestsPage = () => {
  const { user, profile } = useAuth();
  const [selectedProject, setSelectedProject] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const requestsPerPage = 10;

  // Get data from hooks
  const { 
    serviceRequests, 
    projects, 
    getTenantName, 
    getUnitNumber, 
    stats,
    isLoading,
    refetch 
  } = useOptimizedServiceRequests(user?.id, selectedProject);

  // Add "all projects" option to the projects list for the dropdown
  const projectsWithAll = useMemo(() => [
    { id: 'all', name: 'כל הפרוייקטים' },
    ...projects
  ], [projects]);

  // Filter and sort requests
  const filteredAndSortedRequests = useMemo(() => {
    let filtered = serviceRequests.filter(request => {
      // Status filter
      if (statusFilter !== 'all' && request.status !== statusFilter) return false;
      
      // Priority filter
      if (priorityFilter !== 'all' && request.priority !== priorityFilter) return false;
      
      // Category filter - now using category_id
      if (categoryFilter !== 'all' && request.category_id !== categoryFilter) return false;
      
      // Search term
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const tenantName = getTenantName(request.tenant_id);
        const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
        const projectName = projects.find(p => p.id === request.project_id)?.name || '';
        const categoryName = request.service_categories?.name || '';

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

    // Sort requests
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
  }, [serviceRequests, statusFilter, priorityFilter, categoryFilter, searchTerm, sortOrder, getTenantName, getUnitNumber, projects]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedRequests.length / requestsPerPage);
  const currentRequests = filteredAndSortedRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const handleViewRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedRequestId(null);
  };

  // Convert requests to table format
  const tableRequests = currentRequests.map(request => ({
    id: request.id,
    tenant: getTenantName(request.tenant_id),
    apartment: getUnitNumber(request.tenant_id, request.project_id),
    subject: request.title,
    description: request.description,
    date: request.created_at || new Date().toISOString(),
    status: request.status,
    priority: request.priority || 'medium'
  }));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">טוען בקשות שירות...</p>
        </div>
      </div>
    );
  }

  const contractorName = profile?.full_name || profile?.company_name || profile?.email?.split('@')[0] || 'קבלן';

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="container mx-auto p-6 max-w-7xl">
        
        {/* Page Header */}
        <ServiceRequestsPageHeader
          contractorName={contractorName}
          totalRequests={filteredAndSortedRequests.length}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          projects={projects}
        />

        {/* Statistics Cards */}
        <ServiceRequestStats
          total={stats.total}
          pending={stats.pending}
          in_progress={stats.in_progress}
          completed={stats.completed}
        />

        {/* Filters */}
        <ServiceRequestFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
        />

        {/* Service Requests Table */}
        <ServiceRequestsTable
          requests={tableRequests}
          currentPage={currentPage}
          requestsPerPage={requestsPerPage}
          onViewRequest={({ id }) => handleViewRequest(id)}
          onDeleteRequest={(requestId) => {
            console.log('Delete request:', requestId);
            refetch();
          }}
          onRequestsUpdate={refetch}
        />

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

      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
