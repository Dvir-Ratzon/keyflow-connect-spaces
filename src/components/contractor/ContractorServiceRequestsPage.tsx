
import React, { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useServiceRequestsEnhanced } from '@/hooks/useServiceRequestsEnhanced';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import ServiceRequestsHeader from './service-requests/ServiceRequestsHeader';
import ServiceRequestsStats from './service-requests/ServiceRequestStats';
import ServiceRequestsFilters from './service-requests/ServiceRequestsFilters';
import AdvancedFilters from './service-requests/AdvancedFilters';
import BulkActionsBar from './service-requests/BulkActionsBar';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestModal from './service-requests/ServiceRequestModal';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import ExportOptions from './service-requests/ExportOptions';
import CustomViewsSelector from './service-requests/CustomViewsSelector';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  
  // Basic filters state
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

  // Enhanced hook with all advanced features
  const {
    serviceRequests: baseRequests,
    projects,
    getTenantName,
    stats,
    isLoading,
    selectedIds,
    setSelectedIds,
    advancedFilters,
    setAdvancedFilters,
    showAdvancedFilters,
    setShowAdvancedFilters,
    customViews,
    currentView,
    handleBulkStatusUpdate,
    handleBulkDelete,
    handleExportExcel,
    handleExportPDF,
    handleExportCSV,
    handleSaveView,
    handleSelectView,
    handleDeleteView,
    handleSetDefaultView,
    handleQuickStatusChange
  } = useServiceRequestsEnhanced(profile?.id, selectedProject);

  // Apply basic filters to enhanced requests
  const filteredRequests = useMemo(() => {
    return baseRequests.filter(request => {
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
  }, [baseRequests, searchTerm, statusFilter, priorityFilter, categoryFilter, sortOrder]);

  // Pagination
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
    console.log('Create new request');
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsRequestDetailsModalOpen(false);
    setSelectedRequest(null);
  }, []);

  const handleBulkExport = useCallback(() => {
    handleExportCSV();
  }, [handleExportCSV]);

  const handleResetFilters = useCallback(() => {
    setAdvancedFilters({
      priorities: [],
      categories: [],
      tenantName: ''
    });
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setSearchTerm('');
  }, [setAdvancedFilters]);

  return (
    <LoadingOverlay isLoading={isLoading} message="טוען פניות...">
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6" dir="rtl">
        <div className="space-y-6">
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

          {/* Enhanced Header Controls */}
          <div className="mb-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <CustomViewsSelector
                  views={customViews}
                  currentView={currentView}
                  onSelectView={handleSelectView}
                  onDeleteView={handleDeleteView}
                  onSetDefault={handleSetDefaultView}
                />
                
                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="text-sm text-blue-600 hover:text-blue-700 underline"
                >
                  {showAdvancedFilters ? 'הסתר פילטרים מתקדמים' : 'פילטרים מתקדמים'}
                </button>
              </div>

              <ExportOptions
                onExportExcel={handleExportExcel}
                onExportPDF={handleExportPDF}
                onExportCSV={handleExportCSV}
              />
            </div>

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

            <AdvancedFilters
              isOpen={showAdvancedFilters}
              onClose={() => setShowAdvancedFilters(false)}
              filters={advancedFilters}
              onFiltersChange={setAdvancedFilters}
              onSaveView={handleSaveView}
              onResetFilters={handleResetFilters}
            />

            <BulkActionsBar
              selectedIds={selectedIds}
              onClearSelection={() => setSelectedIds([])}
              onBulkStatusUpdate={handleBulkStatusUpdate}
              onBulkDelete={handleBulkDelete}
              onBulkExport={handleBulkExport}
            />
          </div>

          <ServiceRequestsTable
            requests={paginationData.currentRequests}
            currentPage={currentPage}
            requestsPerPage={requestsPerPage}
            selectedIds={selectedIds}
            onViewRequest={handleViewRequestDetails}
            onSelectionChange={setSelectedIds}
            onQuickStatusChange={handleQuickStatusChange}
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
      </div>
    </LoadingOverlay>
  );
};

export default ContractorServiceRequestsPage;
