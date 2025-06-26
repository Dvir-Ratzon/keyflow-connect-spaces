
import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { Card } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import ServiceRequestStats from './service-requests/ServiceRequestStats';
import ServiceRequestFilters from './service-requests/ServiceRequestFilters';
import ServiceRequestsTable from './service-requests/ServiceRequestsTable';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';
import ServiceRequestDetailsModal from './service-requests/ServiceRequestDetailsModal';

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

  // Filter and sort requests
  const filteredAndSortedRequests = useMemo(() => {
    let filtered = serviceRequests.filter(request => {
      // Status filter
      if (statusFilter !== 'all' && request.status !== statusFilter) return false;
      
      // Priority filter
      if (priorityFilter !== 'all' && request.priority !== priorityFilter) return false;
      
      // Category filter
      if (categoryFilter !== 'all' && request.category !== categoryFilter) return false;
      
      // Search term
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const tenantName = getTenantName(request.tenant_id);
        const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
        const projectName = projects.find(p => p.id === request.project_id)?.name || '';

        const searchableText = [
          request.title,
          request.description,
          tenantName,
          unitNumber,
          projectName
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

  const handleProjectViewOption = (option: 'all' | 'specific') => {
    if (option === 'all') {
      setSelectedProject('all');
    } else if (option === 'specific') {
      // For now, just show an alert - in the future this could open a project selection modal
      alert('בקרוב: אפשרות לבחירת פרויקט מסוים');
    }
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
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-3">
                ניהול בקשות שירות
              </h1>
              <p className="text-gray-600 text-lg">
                שלום {contractorName}, כאן תוכל לנהל את כל בקשות השירות מהדיירים
              </p>
            </div>
            <div className="flex items-center gap-4">
              {/* All Projects Dropdown Button */}
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="h-12 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2">
                    <i className="fas fa-building text-lg"></i>
                    כל הפרוייקטים
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80 bg-white border border-gray-200 shadow-xl rounded-lg p-2" align="end">
                  <DropdownMenuItem 
                    onClick={() => handleProjectViewOption('all')}
                    className="text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md"
                  >
                    <div className="flex items-center justify-end gap-3 w-full">
                      <span className="font-medium">צפייה בכלל הקריאות מכל הפרויקטים</span>
                      <i className="fas fa-globe text-blue-500"></i>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleProjectViewOption('specific')}
                    className="text-right hover:bg-purple-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md"
                  >
                    <div className="flex items-center justify-end gap-3 w-full">
                      <span className="font-medium">צפייה בקריאות שירות של פרויקט מסוים (לבחירה)</span>
                      <i className="fas fa-building text-purple-500"></i>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Total Requests Card */}
              <Card className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
                <div className="text-center">
                  <p className="text-sm opacity-90">סה״כ בקשות</p>
                  <p className="text-2xl font-bold">{filteredAndSortedRequests.length}</p>
                </div>
              </Card>
            </div>
          </div>
        </div>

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
        {showDetailsModal && selectedRequestId && (
          <ServiceRequestDetailsModal
            isOpen={showDetailsModal}
            onClose={handleCloseModal}
            request={serviceRequests.find(req => req.id === selectedRequestId)}
            tenantName={selectedRequestId ? getTenantName(serviceRequests.find(req => req.id === selectedRequestId)?.tenant_id || '') : ''}
            unitNumber={selectedRequestId ? getUnitNumber(
              serviceRequests.find(req => req.id === selectedRequestId)?.tenant_id || '',
              serviceRequests.find(req => req.id === selectedRequestId)?.project_id || ''
            ) : ''}
            projectName={selectedRequestId ? projects.find(p => p.id === serviceRequests.find(req => req.id === selectedRequestId)?.project_id)?.name || '' : ''}
          />
        )}

      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
