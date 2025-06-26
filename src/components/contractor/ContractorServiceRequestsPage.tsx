
import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Card } from '@/components/ui/card';
import { FileText } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import ServiceRequestDetailsModal from './service-requests/ServiceRequestDetailsModal';
import ServiceRequestCard from './service-requests/ServiceRequestCard';
import ServiceRequestFilters from './service-requests/ServiceRequestFilters';
import ServiceRequestStats from './service-requests/ServiceRequestStats';
import ServiceRequestsPagination from './service-requests/ServiceRequestsPagination';

type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];
type ServiceRequestPriority = Database['public']['Enums']['service_request_priority'];

const ContractorServiceRequestsPage = () => {
  const { user, profile } = useAuth();
  const [selectedProject, setSelectedProject] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const updateServiceRequest = useUpdateServiceRequest();

  // Get data from hooks
  const { serviceRequests, projects, getTenantName, getUnitNumber, isLoading } = useOptimizedServiceRequests(
    user?.id,
    selectedProject
  );

  // Filter and sort requests
  const filteredRequests = useMemo(() => {
    return serviceRequests
      .filter(request => {
        if (selectedProject !== 'all' && request.project_id !== selectedProject) return false;
        if (statusFilter !== 'all' && request.status !== statusFilter) return false;
        if (priorityFilter !== 'all' && request.priority !== priorityFilter) return false;
        if (categoryFilter !== 'all' && request.category !== categoryFilter) return false;
        
        if (searchQuery) {
          const searchLower = searchQuery.toLowerCase();
          const tenantName = getTenantName(request.tenant_id);
          const projectName = projects.find(p => p.id === request.project_id)?.name || '';
          const unitNumber = getUnitNumber(request.tenant_id, request.project_id);

          const searchableText = [
            request.title,
            request.description,
            tenantName,
            projectName,
            unitNumber
          ].join(' ').toLowerCase();

          if (!searchableText.includes(searchLower)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortOrder) {
          case 'newest':
            return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
          case 'oldest':
            return new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime();
          case 'priority': {
            const priorityValue = { 'urgent': 4, 'high': 3, 'medium': 2, 'low': 1 };
            return (priorityValue[b.priority as keyof typeof priorityValue] || 0) -
              (priorityValue[a.priority as keyof typeof priorityValue] || 0);
          }
          case 'tenant':
            return getTenantName(a.tenant_id).localeCompare(getTenantName(b.tenant_id), 'he');
          default:
            return 0;
        }
      });
  }, [serviceRequests, selectedProject, statusFilter, priorityFilter, categoryFilter, searchQuery, sortOrder, getTenantName, getUnitNumber, projects]);

  // Pagination
  const requestsPerPage = 8;
  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
  const currentRequests = filteredRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const handleStatusChange = async (requestId: string, newStatus: string) => {
    try {
      await updateServiceRequest.mutateAsync({ 
        id: requestId, 
        updates: { status: newStatus as ServiceRequestStatus } 
      });
      toast.success('הסטטוס עודכן בהצלחה');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('שגיאה בעדכון הסטטוס');
    }
  };

  const handleViewRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDetailsModal(true);
  };

  // Statistics for dashboard
  const stats = useMemo(() => {
    const total = filteredRequests.length;
    const pending = filteredRequests.filter(r => r.status === 'pending').length;
    const inProgress = filteredRequests.filter(r => r.status === 'in_progress').length;
    const urgent = filteredRequests.filter(r => r.priority === 'urgent').length;
    
    return { total, pending, inProgress, urgent };
  }, [filteredRequests]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center" dir="rtl">
        <div className="text-center bg-white p-8 rounded-2xl shadow-2xl">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-gray-600 text-lg font-medium">טוען בקשות שירות...</p>
        </div>
      </div>
    );
  }

  const contractorName = profile?.full_name || profile?.email?.split('@')[0] || 'קבלן';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50" dir="rtl">
      <div className="container mx-auto p-6 max-w-7xl">
        
        {/* Enhanced Page Header */}
        <ServiceRequestStats contractorName={contractorName} stats={stats} />

        {/* Enhanced Filters Section */}
        <ServiceRequestFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          projects={projects}
        />

        {/* Enhanced Requests List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {currentRequests.length === 0 ? (
            <div className="lg:col-span-2">
              <Card className="p-16 text-center shadow-2xl border-2 border-gray-100">
                <FileText className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                <h3 className="text-2xl font-semibold text-gray-700 mb-4">לא נמצאו בקשות</h3>
                <p className="text-gray-500 text-lg">לא נמצאו בקשות שירות העונות לקריטריונים שנבחרו</p>
              </Card>
            </div>
          ) : (
            currentRequests.map((request, index) => {
              const projectName = projects.find(p => p.id === request.project_id)?.name || '';
              const tenantName = getTenantName(request.tenant_id);
              const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
              const displayIndex = (currentPage - 1) * requestsPerPage + index + 1;

              return (
                <ServiceRequestCard
                  key={request.id}
                  request={request}
                  displayIndex={displayIndex}
                  tenantName={tenantName}
                  unitNumber={unitNumber}
                  projectName={projectName}
                  onStatusChange={handleStatusChange}
                  onViewRequest={handleViewRequest}
                />
              );
            })
          )}
        </div>

        {/* Enhanced Pagination */}
        <ServiceRequestsPagination
          currentPage={currentPage}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
        />

        {/* Service Request Details Modal */}
        {showDetailsModal && selectedRequestId && (
          <ServiceRequestDetailsModal
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedRequestId(null);
            }}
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
