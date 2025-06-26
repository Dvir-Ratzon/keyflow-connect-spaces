
import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Search, Eye, ChevronDown, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import ServiceRequestDetailsModal from './service-requests/ServiceRequestDetailsModal';

type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];
type ServiceRequestPriority = Database['public']['Enums']['service_request_priority'];

// Map from DB values to Hebrew UI values
const statusMapping: Record<ServiceRequestStatus, string> = {
  'pending': 'ממתין',
  'in_progress': 'בטיפול',
  'completed': 'הושלם',
  'cancelled': 'בוטל'
};

const priorityMapping: Record<ServiceRequestPriority, string> = {
  'urgent': 'דחוף',
  'high': 'דחוף',
  'medium': 'בינוני', 
  'low': 'נמוך'
};

const statusClasses = {
  'ממתין': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'בטיפול': 'bg-blue-100 text-blue-800 border-blue-300',
  'הושלם': 'bg-green-100 text-green-800 border-green-300',
  'בוטל': 'bg-gray-100 text-gray-800 border-gray-300'
};

const priorityClasses = {
  'דחוף': 'bg-red-100 text-red-800 border-red-300',
  'בינוני': 'bg-orange-100 text-orange-800 border-orange-300',
  'נמוך': 'bg-gray-100 text-gray-800 border-gray-300'
};

const ContractorServiceRequestsPage = () => {
  const { user, profile } = useAuth();
  const [selectedProject, setSelectedProject] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const updateServiceRequest = useUpdateServiceRequest();

  // Get data from hooks
  const { serviceRequests, projects, getTenantName, getUnitNumber, isLoading, refetch } = useOptimizedServiceRequests(
    user?.id,
    selectedProject
  );

  const filteredRequests = useMemo(() => {
    return serviceRequests
      .filter(request => {
        // Project filter
        if (selectedProject !== 'all' && request.project_id !== selectedProject) {
          return false;
        }

        // Status filter
        if (statusFilter !== 'all' && request.status !== statusFilter) {
          return false;
        }

        // Priority filter
        if (priorityFilter !== 'all' && request.priority !== priorityFilter) {
          return false;
        }

        // Search filter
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
            unitNumber,
            request.status || '',
            request.priority || ''
          ].join(' ').toLowerCase();

          if (!searchableText.includes(searchLower)) {
            return false;
          }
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
            const priorityValue = { 'דחוף': 3, 'בינוני': 2, 'נמוך': 1 };
            return (priorityValue[priorityMapping[b.priority as ServiceRequestPriority] as keyof typeof priorityValue] || 0) -
              (priorityValue[priorityMapping[a.priority as ServiceRequestPriority] as keyof typeof priorityValue] || 0);
          }
          case 'tenant':
            return getTenantName(a.tenant_id).localeCompare(getTenantName(b.tenant_id), 'he');
          default:
            return 0;
        }
      });
  }, [serviceRequests, selectedProject, statusFilter, priorityFilter, searchQuery, sortOrder, getTenantName, getUnitNumber, projects]);

  // Calculate pagination
  const requestsPerPage = 10;
  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
  const currentRequests = filteredRequests.slice(
    (currentPage - 1) * requestsPerPage,
    currentPage * requestsPerPage
  );

  const handleViewRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDetailsModal(true);
  };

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

  const handlePriorityChange = async (requestId: string, newPriority: string) => {
    try {
      await updateServiceRequest.mutateAsync({ 
        id: requestId, 
        updates: { priority: newPriority as ServiceRequestPriority } 
      });
      toast.success('העדיפות עודכנה בהצלחה');
    } catch (error) {
      console.error('Error updating priority:', error);
      toast.error('שגיאה בעדכון העדיפות');
    }
  };

  const handleDeleteRequest = async () => {
    if (!requestToDelete) return;
    
    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('service_requests')
        .delete()
        .eq('id', requestToDelete);

      if (error) {
        throw error;
      }

      toast.success('הבקשה נמחקה בהצלחה');
      setShowDeleteModal(false);
      setRequestToDelete(null);
      await refetch();
      
    } catch (error) {
      console.error('Error deleting request:', error);
      toast.error('שגיאה במחיקת הבקשה');
    } finally {
      setIsDeleting(false);
    }
  };

  const openDeleteModal = (requestId: string) => {
    setRequestToDelete(requestId);
    setShowDeleteModal(true);
  };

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

  const contractorName = profile?.full_name || profile?.email?.split('@')[0] || 'יוסי';
  const projectsForFilter = [{ id: 'all', name: 'כל הפרויקטים' }, ...projects];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 bg-white rounded-lg shadow-sm border">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1 text-right">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  שלום, {contractorName}!
                </h1>
                <p className="text-gray-600">
                  ברוך הבא לפלטפורמת ניהול הדיירים שלך
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Select value={selectedProject} onValueChange={setSelectedProject}>
                    <SelectTrigger className="w-full text-right">
                      <SelectValue placeholder="בחר פרויקט..." />
                    </SelectTrigger>
                    <SelectContent className="text-right" dir="rtl">
                      {projectsForFilter.map(project => (
                        <SelectItem key={project.id} value={project.id} className="text-right">
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 text-right">
                ניהול בקשות שירות
                <span className="text-sm font-normal text-gray-500 mr-2">({filteredRequests.length} בקשות)</span>
              </h2>
            </div>

            {/* Search and Filter Bar */}
            <div className="mb-6 flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="חפש בקשה לפי נושא, דייר או דירה..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-10 text-right"
                  dir="rtl"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48 text-right">
                  <SelectValue placeholder="כל הסטטוסים" />
                </SelectTrigger>
                <SelectContent className="text-right" dir="rtl">
                  <SelectItem value="all" className="text-right">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending" className="text-right">ממתין</SelectItem>
                  <SelectItem value="in_progress" className="text-right">בטיפול</SelectItem>
                  <SelectItem value="completed" className="text-right">הושלם</SelectItem>
                  <SelectItem value="cancelled" className="text-right">בוטל</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full md:w-48 text-right">
                  <SelectValue placeholder="כל העדיפויות" />
                </SelectTrigger>
                <SelectContent className="text-right" dir="rtl">
                  <SelectItem value="all" className="text-right">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent" className="text-right">דחוף</SelectItem>
                  <SelectItem value="medium" className="text-right">בינוני</SelectItem>
                  <SelectItem value="low" className="text-right">נמוך</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Table */}
            <div className="bg-white border rounded-lg overflow-hidden">
              {/* Table Header */}
              <div className="bg-gray-50 border-b">
                <div className="flex">
                  <div className="w-16 py-4 px-4 text-sm font-medium text-gray-700 text-center">מס׳</div>
                  <div className="w-40 py-4 px-4 text-sm font-medium text-gray-700 text-right">דייר ודירה</div>
                  <div className="flex-1 py-4 px-4 text-sm font-medium text-gray-700 text-right">נושא הבקשה</div>
                  <div className="w-32 py-4 px-4 text-sm font-medium text-gray-700 text-center">תאריך</div>
                  <div className="w-24 py-4 px-4 text-sm font-medium text-gray-700 text-center">סטטוס</div>
                  <div className="w-24 py-4 px-4 text-sm font-medium text-gray-700 text-center">עדיפות</div>
                  <div className="w-32 py-4 px-4 text-sm font-medium text-gray-700 text-center">פעולות</div>
                </div>
              </div>

              {/* Table Body */}
              <div className="divide-y divide-gray-100">
                {currentRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">לא נמצאו בקשות שירות העונות לסינון</p>
                  </div>
                ) : (
                  currentRequests.map((request, index) => {
                    const projectName = projects.find(p => p.id === request.project_id)?.name || '';
                    const tenantName = getTenantName(request.tenant_id);
                    const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
                    const displayIndex = (currentPage - 1) * requestsPerPage + index + 1;

                    const hebrewStatus = statusMapping[request.status as ServiceRequestStatus] || request.status;
                    const hebrewPriority = priorityMapping[request.priority as ServiceRequestPriority] || request.priority;

                    return (
                      <div key={request.id} className="flex hover:bg-gray-25 transition-colors">
                        <div className="w-16 py-4 px-4 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-900">{displayIndex}</span>
                        </div>
                        
                        <div className="w-40 py-4 px-4 flex items-center justify-end">
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">{tenantName}</p>
                            <p className="text-xs text-gray-500">דירה {unitNumber}</p>
                          </div>
                        </div>
                        
                        <div className="flex-1 py-4 px-4 flex items-center justify-end">
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900 line-clamp-1">{request.title || 'ללא נושא'}</p>
                            <p className="text-xs text-gray-500 line-clamp-1">{request.description}</p>
                          </div>
                        </div>
                        
                        <div className="w-32 py-4 px-4 flex items-center justify-center">
                          <p className="text-sm text-gray-900">
                            {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                          </p>
                        </div>
                        
                        {/* Status with Popover */}
                        <div className="w-24 py-4 px-4 flex items-center justify-center">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className={`text-xs rounded-full px-3 py-1 border font-medium ${statusClasses[hebrewStatus as keyof typeof statusClasses] || 'bg-gray-50 text-gray-700 border-gray-200'}`}
                              >
                                {hebrewStatus}
                                <ChevronDown className="w-3 h-3 mr-1" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-32 p-1 bg-white border rounded-lg shadow-lg z-50" align="center" dir="rtl">
                              <div className="space-y-1">
                                {(['ממתין', 'בטיפול', 'הושלם', 'בוטל']).map((status) => (
                                  <Button
                                    key={status}
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleStatusChange(request.id, status === 'ממתין' ? 'pending' : status === 'בטיפול' ? 'in_progress' : status === 'הושלם' ? 'completed' : 'cancelled')}
                                    className={`w-full justify-end text-xs text-right hover:bg-gray-50 ${hebrewStatus === status ? 'bg-blue-50 text-blue-700' : ''}`}
                                  >
                                    {status}
                                  </Button>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </div>
                        
                        {/* Priority with Popover */}
                        <div className="w-24 py-4 px-4 flex items-center justify-center">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className={`text-xs rounded-full px-3 py-1 border font-medium ${priorityClasses[hebrewPriority as keyof typeof priorityClasses] || 'bg-gray-50 text-gray-700 border-gray-200'}`}
                              >
                                {hebrewPriority}
                                <ChevronDown className="w-3 h-3 mr-1" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-28 p-1 bg-white border rounded-lg shadow-lg z-50" align="center" dir="rtl">
                              <div className="space-y-1">
                                {(['דחוף', 'בינוני', 'נמוך']).map((priority) => (
                                  <Button
                                    key={priority}
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePriorityChange(request.id, priority === 'דחוף' ? 'urgent' : priority === 'בינוני' ? 'medium' : 'low')}
                                    className={`w-full justify-end text-xs text-right hover:bg-gray-50 ${hebrewPriority === priority ? 'bg-blue-50 text-blue-700' : ''}`}
                                  >
                                    {priority}
                                  </Button>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="w-32 py-4 px-4 flex items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewRequest(request.id)}
                            className="text-xs px-3 py-1 rounded border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            צפה
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDeleteModal(request.id)}
                            className="text-xs px-3 py-1 rounded border-red-200 text-red-700 bg-red-50 hover:bg-red-100 hover:border-red-300 flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            מחק
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="w-9 h-9 border rounded-lg hover:bg-blue-50 hover:border-blue-300"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>

              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <Button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 rounded-lg ${currentPage === pageNum
                        ? 'bg-blue-600 text-white'
                        : 'border hover:bg-blue-50 hover:border-blue-300'
                      }`}
                    variant={currentPage === pageNum ? "default" : "outline"}
                  >
                    {pageNum}
                  </Button>
                );
              })}

              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="w-9 h-9 border rounded-lg hover:bg-blue-50 hover:border-blue-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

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

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir="rtl">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 text-right">אישור מחיקה</h3>
                <p className="text-gray-600 text-right">
                  האם אתה בטוח שברצונך למחוק את בקשת השירות הזאת?
                </p>
                <p className="text-sm text-red-600 mt-2 text-right">
                  פעולה זו לא ניתנת לביטול
                </p>
              </div>
              
              <div className="flex gap-3 justify-center">
                <Button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setRequestToDelete(null);
                  }}
                  variant="outline"
                  className="flex-1 text-right"
                  disabled={isDeleting}
                >
                  ביטול
                </Button>
                <Button
                  onClick={handleDeleteRequest}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white text-right"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'מוחק...' : 'מחק'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
