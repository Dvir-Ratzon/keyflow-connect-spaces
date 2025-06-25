
import React, { useState } from 'react';
import ServiceRequestsHeader from './service-requests/ServiceRequestsHeader';
import ServiceRequestsFilters from './service-requests/ServiceRequestsFilters';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import RequestDetailsModal from './service-requests/RequestDetailsModal';
import { serviceRequestsData } from './service-requests/mockData';

const ContractorServiceRequestsPage = () => {
  const [selectedProject, setSelectedProject] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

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
      if (selectedProject !== 'all' && request.project !== projects.find(p => p.id === selectedProject)?.name) {
        return false;
      }
      if (statusFilter !== 'all' && request.status !== statusFilter) {
        return false;
      }
      if (priorityFilter !== 'all' && request.priority !== priorityFilter) {
        return false;
      }
      if (searchTerm && !request.subject.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !request.tenant.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !request.apartment.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'oldest':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'priority':
          const priorityOrder = { urgent: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'tenant':
          return a.tenant.localeCompare(b.tenant, 'he');
        default:
          return 0;
      }
    });

  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
  const currentRequests = filteredRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const handleViewRequest = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const handleDeleteRequest = (requestId) => {
    console.log('Delete request:', requestId);
    // Handle delete logic here
  };

  const handleStatusUpdate = (requestId, newStatus) => {
    console.log('Update status:', requestId, newStatus);
    // Handle status update logic here
  };

  const handlePriorityUpdate = (requestId, newPriority) => {
    console.log('Update priority:', requestId, newPriority);
    // Handle priority update logic here
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" dir="rtl">
      <div className="p-6 space-y-6">
        {/* Header */}
        <ServiceRequestsHeader
          profileName="יוסי"
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          projects={projects}
        />

        {/* Main Panel */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg">
          <div className="p-6">
            {/* Title */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
                <span className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                  <i className="fas fa-clipboard-list text-blue-600 text-lg"></i>
                </span>
                ניהול בקשות שירות
              </h2>
            </div>

            {/* Filters */}
            <ServiceRequestsFilters
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              priorityFilter={priorityFilter}
              setPriorityFilter={setPriorityFilter}
              sortOrder={sortBy}
              setSortOrder={setSortBy}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />

            {/* Table */}
            <ServiceRequestsTable
              requests={currentRequests}
              currentPage={currentPage}
              requestsPerPage={requestsPerPage}
              onViewRequest={handleViewRequest}
              onDeleteRequest={handleDeleteRequest}
              onStatusUpdate={handleStatusUpdate}
              onPriorityUpdate={handlePriorityUpdate}
            />

            {/* Pagination */}
            <ServiceRequestsPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>

        {/* Request Details Modal */}
        {showDetailsModal && selectedRequest && (
          <RequestDetailsModal
            isOpen={showDetailsModal}
            request={selectedRequest}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedRequest(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
