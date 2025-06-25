
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ServiceRequestsHeader from './service-requests/ServiceRequestsHeader';
import ServiceRequestsFilters from './service-requests/ServiceRequestsFilters';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import CreateRequestModal from './service-requests/CreateRequestModal';
import RequestDetailsModal from './service-requests/RequestDetailsModal';
import { serviceRequestsData } from './service-requests/mockData';

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  
  // State management
  const [selectedProject, setSelectedProject] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const requestsPerPage = 10;
  const projects = [
    { id: 'all', name: 'כל הפרויקטים' },
    { id: '1', name: 'מגדלי הים התיכון' },
    { id: '2', name: 'שכונת הדרים' },
    { id: '3', name: 'פארק המושבה' },
    { id: '4', name: 'מתחם הצפון' },
    { id: '5', name: 'עיר הדרום' }
  ];

  // Filter and sort requests
  const filteredRequests = serviceRequestsData
    .filter(request => {
      if (selectedProject !== 'all' && request.project !== selectedProject) return false;
      if (statusFilter !== 'all' && request.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && request.priority !== priorityFilter) return false;
      if (searchTerm && !request.subject.includes(searchTerm) && !request.tenant.includes(searchTerm)) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortOrder) {
        case 'newest': return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'oldest': return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'priority': 
          const priorityOrder = { 'urgent': 3, 'medium': 2, 'low': 1 };
          return priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder];
        case 'tenant': return a.tenant.localeCompare(b.tenant, 'he');
        default: return 0;
      }
    });

  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const handleCreateRequest = () => {
    setIsCreateModalOpen(true);
  };

  const handleViewRequest = (request: any) => {
    setSelectedRequest(request);
    setIsDetailsModalOpen(true);
  };

  const handleDeleteRequest = (requestId: string) => {
    console.log('Delete request:', requestId);
    // Implementation will be added later
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6" dir="rtl">
      <div className="space-y-6">
        {/* Header */}
        <ServiceRequestsHeader
          profileName={profile?.full_name}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          projects={projects}
          onCreateRequest={handleCreateRequest}
        />

        {/* Main Panel */}
        <div className="p-6 bg-white border border-gray-200 shadow-lg rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <i className="fas fa-clipboard-list text-blue-600"></i>
            </span>
            <h2 className="text-3xl font-bold text-gray-900">ניהול בקשות שירות</h2>
          </div>

          {/* Filters */}
          <ServiceRequestsFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            priorityFilter={priorityFilter}
            setPriorityFilter={setPriorityFilter}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
          />

          {/* Table */}
          <ServiceRequestsTable
            requests={paginatedRequests}
            currentPage={currentPage}
            requestsPerPage={requestsPerPage}
            onViewRequest={handleViewRequest}
            onDeleteRequest={handleDeleteRequest}
          />

          {/* Pagination */}
          <ServiceRequestsPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Modals */}
      <CreateRequestModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <RequestDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        request={selectedRequest}
      />
    </div>
  );
};

export default ContractorServiceRequestsPage;
