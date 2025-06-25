
import React, { useState, useMemo } from 'react';
import ServiceRequestsHeader from './service-requests/ServiceRequestsHeader';
import ServiceRequestsFilters from './service-requests/ServiceRequestsFilters';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import ServiceRequestDetailsModal from './service-requests/ServiceRequestDetailsModal';
import BulkActionsBar from './service-requests/BulkActionsBar';
import AdvancedFilters from './service-requests/AdvancedFilters';
import { useServiceRequestsEnhanced } from '@/hooks/useServiceRequestsEnhanced';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';

const ContractorServiceRequestsPage = () => {
  const { user, profile } = useAuth();
  const [selectedProject, setSelectedProject] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const requestsPerPage = 10;

  // Use enhanced hook
  const enhancedData = useServiceRequestsEnhanced(user?.id, selectedProject);

  // Basic filtering (keeping existing functionality)
  const filteredRequests = useMemo(() => {
    return enhancedData.serviceRequests
      .filter(request => {
        // Status filter
        if (statusFilter !== 'all' && request.status !== statusFilter) {
          return false;
        }
        
        // Priority filter
        if (priorityFilter !== 'all' && request.priority !== priorityFilter) {
          return false;
        }

        // Category filter
        if (categoryFilter !== 'all' && request.category !== categoryFilter) {
          return false;
        }
        
        // Search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const tenantName = enhancedData.getTenantName(request.tenant_id);
          const unitNumber = enhancedData.getUnitNumber(request.tenant_id, request.project_id);
          const dateStr = new Date(request.created_at || '').toLocaleDateString('he-IL');
          
          const searchableText = [
            request.title,
            request.description,
            tenantName,
            unitNumber,
            dateStr,
            request.status || '',
            request.priority || '',
            request.category || ''
          ].join(' ').toLowerCase();
          
          if (!searchableText.includes(searchLower)) {
            return false;
          }
        }
        
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'newest':
            return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
          case 'oldest':
            return new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime();
          case 'priority':
            const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
            return (priorityOrder[b.priority as keyof typeof priorityOrder] || 2) - 
                   (priorityOrder[a.priority as keyof typeof priorityOrder] || 2);
          case 'tenant':
            const tenantA = enhancedData.getTenantName(a.tenant_id);
            const tenantB = enhancedData.getTenantName(b.tenant_id);
            return tenantA.localeCompare(tenantB, 'he');
          default:
            return 0;
        }
      });
  }, [enhancedData.serviceRequests, statusFilter, priorityFilter, categoryFilter, searchTerm, sortBy, enhancedData.getTenantName, enhancedData.getUnitNumber]);

  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
  const currentRequests = filteredRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  // Transform data for the table component
  const transformedRequests = currentRequests.map((request) => ({
    id: request.id,
    tenant: enhancedData.getTenantName(request.tenant_id),
    apartment: enhancedData.getUnitNumber(request.tenant_id, request.project_id),
    subject: request.title,
    description: request.description,
    date: request.created_at || new Date().toISOString(),
    status: request.status || 'pending',
    priority: request.priority || 'medium',
    project: enhancedData.projects.find(p => p.id === request.project_id)?.name || 'פרויקט לא ידוע'
  }));

  const handleViewRequest = (request: any) => {
    setSelectedRequestId(request.id);
    setShowDetailsModal(true);
  };

  const handleRequestsUpdate = () => {
    // The enhanced hook will automatically refetch data
    console.log('Requests updated - data will refresh automatically');
  };

  if (enhancedData.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">טוען בקשות שירות...</p>
        </div>
      </div>
    );
  }

  // Get contractor name from profile
  const contractorName = profile?.full_name || profile?.email?.split('@')[0] || 'יוסי';

  // Create projects for filter (adding "all projects" option)
  const projectsForFilter = [
    { id: 'all', name: 'כל הפרויקטים' },
    ...enhancedData.projects
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" dir="rtl">
      <div className="p-6 space-y-6">
        {/* Header */}
        <ServiceRequestsHeader
          profileName={contractorName}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          projects={projectsForFilter}
        />

        {/* Main Panel */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg">
          <div className="p-6">
            {/* Title with Advanced Filters Toggle */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
                <span className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                  <i className="fas fa-clipboard-list text-blue-600 text-lg"></i>
                </span>
                ניהול בקשות שירות
                <span className="text-sm font-normal text-gray-500">({filteredRequests.length} בקשות)</span>
              </h2>
              
              <Button
                variant={enhancedData.showAdvancedFilters ? "default" : "outline"}
                onClick={() => enhancedData.setShowAdvancedFilters(!enhancedData.showAdvancedFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                סינון מתקדם
              </Button>
            </div>

            {/* Advanced Filters */}
            <AdvancedFilters
              isVisible={enhancedData.showAdvancedFilters}
              dateFrom={enhancedData.advancedFilters.dateFrom}
              dateTo={enhancedData.advancedFilters.dateTo}
              onDateFromChange={(date) => enhancedData.setAdvancedFilters(prev => ({ ...prev, dateFrom: date }))}
              onDateToChange={(date) => enhancedData.setAdvancedFilters(prev => ({ ...prev, dateTo: date }))}
              priorities={enhancedData.advancedFilters.priorities}
              onPrioritiesChange={(priorities) => enhancedData.setAdvancedFilters(prev => ({ ...prev, priorities }))}
              categories={enhancedData.advancedFilters.categories}
              onCategoriesChange={(categories) => enhancedData.setAdvancedFilters(prev => ({ ...prev, categories }))}
              tenantName={enhancedData.advancedFilters.tenantName}
              onTenantNameChange={(tenantName) => enhancedData.setAdvancedFilters(prev => ({ ...prev, tenantName }))}
              onClearAll={() => enhancedData.setAdvancedFilters({ priorities: [], categories: [], tenantName: '' })}
            />

            {/* Basic Filters */}
            <ServiceRequestsFilters
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              priorityFilter={priorityFilter}
              setPriorityFilter={setPriorityFilter}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              sortOrder={sortBy}
              setSortOrder={setSortBy}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />

            {/* Bulk Actions Bar */}
            <BulkActionsBar
              selectedIds={enhancedData.selectedIds}
              onClearSelection={() => enhancedData.setSelectedIds([])}
              onBulkStatusUpdate={enhancedData.handleBulkStatusUpdate}
              onBulkDelete={enhancedData.handleBulkDelete}
              onBulkExport={enhancedData.handleExportCSV}
            />

            {/* Table */}
            <ServiceRequestsTable
              requests={transformedRequests}
              currentPage={currentPage}
              requestsPerPage={requestsPerPage}
              onViewRequest={handleViewRequest}
              onDeleteRequest={() => {}}
              onRequestsUpdate={handleRequestsUpdate}
              selectedIds={enhancedData.selectedIds}
              onSelectionChange={enhancedData.setSelectedIds}
              onQuickStatusChange={enhancedData.handleQuickStatusChange}
            />

            {/* Pagination */}
            <ServiceRequestsPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>

        {/* Service Request Details Modal */}
        {showDetailsModal && selectedRequestId && (
          <ServiceRequestDetailsModal
            isOpen={showDetailsModal}
            requestId={selectedRequestId}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedRequestId(null);
            }}
            onRequestsUpdate={handleRequestsUpdate}
          />
        )}
      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
