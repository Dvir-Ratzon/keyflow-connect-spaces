
import React, { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import ServiceRequestsHeader from './service-requests/ServiceRequestsHeader';
import ServiceRequestsStats from './service-requests/ServiceRequestStats';
import ServiceRequestsFilters from './service-requests/ServiceRequestsFilters';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestModal from './service-requests/ServiceRequestModal';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  
  // State management
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [requestsPerPage] = useState(10);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [isRequestDetailsModalOpen, setIsRequestDetailsModalOpen] = useState(false);

  // Optimized data fetching
  const {
    serviceRequests,
    projects,
    getTenantName,
    stats,
    isLoading
  } = useOptimizedServiceRequests(profile?.id, selectedProject);

  // Memoized filtered and sorted requests
  const filteredRequests = useMemo(() => {
    return serviceRequests.filter(request => {
      const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' || request.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    }).sort((a, b) => {
      const dateA = new Date(a.created_at || '').getTime();
      const dateB = new Date(b.created_at || '').getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [serviceRequests, searchTerm, statusFilter, priorityFilter, categoryFilter, sortOrder]);

  // Memoized pagination
  const paginationData = useMemo(() => {
    const indexOfLastRequest = currentPage * requestsPerPage;
    const indexOfFirstRequest = indexOfLastRequest - requestsPerPage;
    const currentRequests = filteredRequests.slice(indexOfFirstRequest, indexOfLastRequest);
    const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
    
    return { currentRequests, totalPages };
  }, [filteredRequests, currentPage, requestsPerPage]);

  // Event handlers
  const handleViewRequestDetails = useCallback((request: ServiceRequest) => {
    setSelectedRequest(request);
    setIsRequestDetailsModalOpen(true);
  }, []);

  const handlePageChange = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
  }, []);

  const handleCreateRequest = useCallback(() => {
    // TODO: Implement create request functionality
    console.log('Create new request');
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsRequestDetailsModalOpen(false);
    setSelectedRequest(null);
  }, []);

  return (
    <LoadingOverlay isLoading={isLoading} message="טוען פניות...">
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <ServiceRequestsHeader
          profileName={profile?.full_name || profile?.company_name}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          projects={projects}
          onCreateRequest={handleCreateRequest}
        />

        <ServiceRequestsStats
          total={stats.total}
          pending={stats.pending}
          in_progress={stats.in_progress}
          completed={stats.completed}
        />

        <ServiceRequestsFilters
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

        <ServiceRequestsTable
          requests={paginationData.currentRequests}
          currentPage={currentPage}
          requestsPerPage={requestsPerPage}
          onViewRequest={handleViewRequestDetails}
          getTenantName={getTenantName}
        />

        <ServiceRequestsPagination
          currentPage={currentPage}
          totalPages={paginationData.totalPages}
          onPageChange={handlePageChange}
        />

        <ServiceRequestModal
          isOpen={isRequestDetailsModalOpen}
          onClose={handleCloseModal}
          request={selectedRequest}
          getTenantName={getTenantName}
        />
      </div>
    </LoadingOverlay>
  );
};

export default ContractorServiceRequestsPage;
