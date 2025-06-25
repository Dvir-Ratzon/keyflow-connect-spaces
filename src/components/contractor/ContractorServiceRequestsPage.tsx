
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Tag, ArrowDownNarrowWide, ArrowUpNarrowWide, Eye, Trash2, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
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
  'ממתין': 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
  'בטיפול': 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
  'הושלם': 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100',
  'בוטל': 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
};

const priorityClasses = {
  'דחוף': 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
  'בינוני': 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
  'נמוך': 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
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
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [dropdownType, setDropdownType] = useState<'status' | 'priority' | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const updateServiceRequest = useUpdateServiceRequest();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
        setDropdownType(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Get data from hooks
  const { serviceRequests, projects, getTenantName, getUnitNumber, isLoading } = useOptimizedServiceRequests(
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
      setOpenDropdownId(null);
      toast.success('הסטטוס עודכן בהצלחה');
    } catch (error) {
      toast.error('שגיאה בעדכון הסטטוס');
    }
  };

  const handlePriorityChange = async (requestId: string, newPriority: string) => {
    try {
      await updateServiceRequest.mutateAsync({ 
        id: requestId, 
        updates: { priority: newPriority as ServiceRequestPriority } 
      });
      setOpenDropdownId(null);
      toast.success('העדיפות עודכנה בהצלחה');
    } catch (error) {
      toast.error('שגיאה בעדכון העדיפות');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center" dir="rtl">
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100" dir="rtl">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 bg-gradient-to-r from-white to-blue-50 rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1 text-right">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                  שלום, {contractorName}!
                </h1>
                <p className="text-gray-500 text-base font-medium leading-relaxed">
                  ברוך הבא לפלטפורמת ניהול הדיירים שלך
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative w-72">
                  <Select value={selectedProject} onValueChange={setSelectedProject}>
                    <SelectTrigger className="w-full h-11 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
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
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
                <span className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                  <Filter className="text-blue-600 w-4 h-4" />
                </span>
                ניהול בקשות שירות
                <span className="text-sm font-normal text-gray-500">({filteredRequests.length} בקשות)</span>
              </h2>
            </div>

            {/* Search and Filter Bar */}
            <div className="mb-6 flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="חפש בקשה לפי נושא, דייר או דירה..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pr-10 text-right border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl"
                  dir="rtl"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48 h-11 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium">
                  <SelectValue placeholder="כל הסטטוסים" />
                </SelectTrigger>
                <SelectContent className="text-right" dir="rtl">
                  <SelectItem value="all">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending">ממתין</SelectItem>
                  <SelectItem value="in_progress">בטיפול</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                  <SelectItem value="cancelled">בוטל</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full md:w-48 h-11 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium">
                  <SelectValue placeholder="כל העדיפויות" />
                </SelectTrigger>
                <SelectContent className="text-right" dir="rtl">
                  <SelectItem value="all">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent">דחוף</SelectItem>
                  <SelectItem value="medium">בינוני</SelectItem>
                  <SelectItem value="low">נמוך</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="w-full md:w-48 h-11 rounded-xl text-sm flex items-center justify-center gap-2"
                onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : sortOrder === 'oldest' ? 'priority' : sortOrder === 'priority' ? 'tenant' : 'newest')}
              >
                {sortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
                {sortOrder === 'newest' ? 'החדשים ביותר' : 
                 sortOrder === 'oldest' ? 'הישנים ביותר' : 
                 sortOrder === 'priority' ? 'לפי עדיפות' : 'לפי דייר'}
              </Button>
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
                <div className="grid grid-cols-12 gap-6 p-4 text-right">
                  <div className="col-span-1 text-sm font-bold text-gray-900 text-center">מס׳</div>
                  <div className="col-span-2 text-sm font-bold text-gray-900 text-right">דייר ודירה</div>
                  <div className="col-span-3 text-sm font-bold text-gray-900 text-right">נושא הבקשה</div>
                  <div className="col-span-2 text-sm font-bold text-gray-900 text-center">תאריך</div>
                  <div className="col-span-1 text-sm font-bold text-gray-900 text-center">סטטוס</div>
                  <div className="col-span-1 text-sm font-bold text-gray-900 text-center">עדיפות</div>
                  <div className="col-span-2 text-sm font-bold text-gray-900 text-center">פעולות</div>
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {currentRequests.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-gray-500 text-base font-medium">לא נמצאו בקשות שירות העונות לסינון</p>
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
                      <div key={request.id} className="grid grid-cols-12 gap-6 p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300 cursor-pointer">
                        <div className="col-span-1 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-500">{displayIndex}</span>
                        </div>
                        <div className="col-span-2 flex items-center">
                          <div className="text-right w-full">
                            <p className="text-sm font-semibold text-gray-900 text-right">{tenantName}</p>
                            <p className="text-xs text-gray-500 text-right">דירה {unitNumber}</p>
                          </div>
                        </div>
                        <div className="col-span-3 flex items-center">
                          <div className="text-right w-full">
                            <p className="text-sm font-semibold text-gray-900 line-clamp-1 text-right">{request.title || 'ללא נושא'}</p>
                            <p className="text-xs text-gray-500 line-clamp-1 text-right">{request.description}</p>
                          </div>
                        </div>
                        <div className="col-span-2 flex items-center justify-center">
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                          </p>
                        </div>
                        <div className="col-span-1 flex items-center justify-center">
                          <div className="relative" ref={openDropdownId === request.id && dropdownType === 'status' ? dropdownRef : null}>
                            <button
                              onClick={() => {
                                setOpenDropdownId(openDropdownId === request.id ? null : request.id);
                                setDropdownType('status');
                              }}
                              className={`border px-3 py-1 text-xs rounded-full font-medium flex items-center gap-1 ${statusClasses[hebrewStatus as keyof typeof statusClasses] || ''}`}
                            >
                              {hebrewStatus}
                              <ChevronDown className="w-3 h-3 ml-1" />
                            </button>
                            <div className={`absolute bg-white shadow-lg rounded-lg p-2 w-32 z-10 mt-1 right-0 ${openDropdownId === request.id && dropdownType === 'status' ? 'block' : 'hidden'}`}>
                              {(['ממתין', 'בטיפול', 'הושלם', 'בוטל']).map((status) => (
                                <button
                                  key={status}
                                  onClick={() => handleStatusChange(request.id, status === 'ממתין' ? 'pending' : status === 'בטיפול' ? 'in_progress' : status === 'הושלם' ? 'completed' : 'cancelled')}
                                  className={`w-full text-right px-3 py-2 rounded-md text-sm ${hebrewStatus === status ? 'bg-gray-100' : ''} hover:bg-gray-50`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="col-span-1 flex items-center justify-center">
                          <div className="relative" ref={openDropdownId === request.id && dropdownType === 'priority' ? dropdownRef : null}>
                            <button
                              onClick={() => {
                                setOpenDropdownId(openDropdownId === request.id ? null : request.id);
                                setDropdownType('priority');
                              }}
                              className={`border px-3 py-1 text-xs rounded-full font-medium flex items-center gap-1 ${priorityClasses[hebrewPriority as keyof typeof priorityClasses] || ''}`}
                            >
                              {hebrewPriority}
                              <ChevronDown className="w-3 h-3 ml-1" />
                            </button>
                            <div className={`absolute bg-white shadow-lg rounded-lg p-2 w-32 z-10 mt-1 right-0 ${openDropdownId === request.id && dropdownType === 'priority' ? 'block' : 'hidden'}`}>
                              {(['דחוף', 'בינוני', 'נמוך']).map((priority) => (
                                <button
                                  key={priority}
                                  onClick={() => handlePriorityChange(request.id, priority === 'דחוף' ? 'urgent' : priority === 'בינוני' ? 'medium' : 'low')}
                                  className={`w-full text-right px-3 py-2 rounded-md text-sm ${hebrewPriority === priority ? 'bg-gray-100' : ''} hover:bg-gray-50`}
                                >
                                  {priority}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="col-span-2 flex items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewRequest(request.id)}
                            className="h-8 px-3 text-xs rounded-lg border border-gray-300 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                          >
                            <Eye className="w-3 h-3 ml-1" />
                            צפה
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 text-xs rounded-lg border border-gray-300 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                          >
                            <Trash2 className="w-3 h-3 ml-1" />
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
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 border border-gray-300 rounded-full hover:bg-blue-50 hover:border-blue-300"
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
                    className={`w-10 h-10 rounded-full ${currentPage === pageNum
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                        : 'border border-gray-300 hover:bg-blue-50 hover:border-blue-300'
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
                className="w-10 h-10 border border-gray-300 rounded-full hover:bg-blue-50 hover:border-blue-300"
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
      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
