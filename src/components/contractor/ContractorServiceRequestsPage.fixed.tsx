import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import RequestDetailsModal from './service-requests/RequestDetailsModal';
import { Database } from '@/integrations/supabase/types';

// Type definitions for better type safety
type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];
type ServiceRequestPriority = Database['public']['Enums']['service_request_priority'];

// Define priority types and colors
type PriorityType = 'דחוף' | 'בינוני' | 'נמוך';
type StatusType = 'ממתין' | 'בטיפול' | 'הושלם' | 'בוטל';

// Map from DB values to Hebrew UI values
const priorityMapping: Record<ServiceRequestPriority, PriorityType> = {
  'urgent': 'דחוף',
  'medium': 'בינוני',
  'low': 'נמוך',
  'high': 'דחוף' // Map high to urgent in Hebrew
};

const statusMapping: Record<ServiceRequestStatus, StatusType> = {
  'pending': 'ממתין',
  'in_progress': 'בטיפול',
  'completed': 'הושלם',
  'cancelled': 'בוטל'
};

// Reverse mappings (Hebrew to DB values)
const priorityReverseMapping: Record<PriorityType, ServiceRequestPriority> = {
  'דחוף': 'urgent',
  'בינוני': 'medium',
  'נמוך': 'low'
};

const statusReverseMapping: Record<StatusType, ServiceRequestStatus> = {
  'ממתין': 'pending',
  'בטיפול': 'in_progress',
  'הושלם': 'completed',
  'בוטל': 'cancelled'
};

const priorityClasses = {
  'דחוף': 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
  'בינוני': 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
  'נמוך': 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
};

const priorityIcons = {
  'דחוף': 'text-red-600',
  'בינוני': 'text-orange-600',
  'נמוך': 'text-gray-600'
};

const statusClasses = {
  'ממתין': 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
  'בטיפול': 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
  'הושלם': 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
};

const statusIcons = {
  'ממתין': 'fas fa-hourglass-half',
  'בטיפול': 'far fa-dot-circle',
  'הושלם': 'fas fa-check'
};

const ContractorServiceRequestsPage = () => {
  const { user, profile } = useAuth();
  const [selectedProject, setSelectedProject] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'priority' | 'tenant'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [dropdownType, setDropdownType] = useState<'status' | 'priority' | null>(null);

  // Ref for the dropdown container
  const dropdownRef = useRef<HTMLDivElement>(null);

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

          // Search in multiple fields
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
            const priorityValue = {
              'דחוף': 3,
              'בינוני': 2,
              'נמוך': 1
            };
            return (priorityValue[priorityMapping[b.priority as ServiceRequestPriority] as PriorityType] || 0) -
              (priorityValue[priorityMapping[a.priority as ServiceRequestPriority] as PriorityType] || 0);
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

  // Handle viewing request details
  const handleViewRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDetailsModal(true);
  };

  // Handle status change with proper typing
  const handleStatusChange = (requestId: string, newStatus: StatusType) => {
    console.log('Update status:', requestId, newStatus, statusReverseMapping[newStatus]);
    // Update in the database
    const dbStatus: ServiceRequestStatus = statusReverseMapping[newStatus];

    // Here would be Supabase implementation to update the status
    // For now, let's add a mock implementation
    const requestIndex = serviceRequests.findIndex(req => req.id === requestId);
    if (requestIndex >= 0) {
      const updatedRequests = [...serviceRequests];
      updatedRequests[requestIndex] = {
        ...updatedRequests[requestIndex],
        status: dbStatus
      };
      // In a real implementation, we'd update the database and then refetch
    }
  };

  // Handle priority change with proper typing
  const handlePriorityChange = (requestId: string, newPriority: PriorityType) => {
    console.log('Update priority:', requestId, newPriority, priorityReverseMapping[newPriority]);
    // Update in the database
    const dbPriority: ServiceRequestPriority = priorityReverseMapping[newPriority];

    // Here would be Supabase implementation to update the priority
    // For now, let's add a mock implementation
    const requestIndex = serviceRequests.findIndex(req => req.id === requestId);
    if (requestIndex >= 0) {
      const updatedRequests = [...serviceRequests];
      updatedRequests[requestIndex] = {
        ...updatedRequests[requestIndex],
        priority: dbPriority
      };
      // In a real implementation, we'd update the database and then refetch
    }
  };

  // Handle deleting a request
  const handleDeleteRequest = (requestId: string) => {
    console.log('Delete request:', requestId);
    // Add actual implementation using Supabase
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

  // Get contractor name from profile
  const contractorName = profile?.full_name || profile?.email?.split('@')[0] || 'יוסי';

  // Create projects for filter dropdown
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
                  <i className="fas fa-building absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-600"></i>
                  <select
                    className="w-full h-11 pl-3 pr-10 text-right border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white appearance-none"
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                  >
                    {projectsForFilter.map(project => (
                      <option key={project.id} value={project.id}>{project.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-gray-900 text-right flex items-center gap-3">
                <span className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
                  <i className="fas fa-clipboard-list text-blue-600 text-lg"></i>
                </span>
                ניהול בקשות שירות
                <span className="text-sm font-normal text-gray-500">({filteredRequests.length} בקשות)</span>
              </h2>

              <Button
                variant="outline"
                onClick={() => { }}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                סינון מתקדם
              </Button>
            </div>

            {/* Search and Filter Bar */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="חיפוש בבקשות..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-3 pr-10 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 text-right"
                />
                <i className="fas fa-search absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>

              <div className="relative">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full h-11 pl-3 pr-10 text-right border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white appearance-none"
                >
                  <option value="all">כל העדיפויות</option>
                  <option value="urgent">דחוף</option>
                  <option value="medium">בינוני</option>
                  <option value="low">נמוך</option>
                </select>
                <i className="fas fa-tag absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full h-11 pl-3 pr-10 text-right border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white appearance-none"
                >
                  <option value="all">כל הסטטוסים</option>
                  <option value="pending">ממתין</option>
                  <option value="in_progress">בטיפול</option>
                  <option value="completed">הושלם</option>
                  <option value="cancelled">בוטל</option>
                </select>
                <i className="fas fa-tasks absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>

              <div className="relative">
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as any)}
                  className="w-full h-11 pl-3 pr-10 text-right border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white appearance-none"
                >
                  <option value="newest">החדשים ביותר</option>
                  <option value="oldest">הישנים ביותר</option>
                  <option value="priority">לפי עדיפות</option>
                  <option value="tenant">לפי שם דייר</option>
                </select>
                <i className="fas fa-sort absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="uppercase bg-gray-50 text-gray-600 rounded-lg mb-4">
                  <tr>
                    <th className="px-4 py-3 font-medium">#</th>
                    <th className="px-4 py-3 font-medium">דייר</th>
                    <th className="px-4 py-3 font-medium">נושא הבקשה</th>
                    <th className="px-4 py-3 font-medium">תאריך</th>
                    <th className="px-4 py-3 font-medium">עדיפות</th>
                    <th className="px-4 py-3 font-medium">סטטוס</th>
                    <th className="px-4 py-3 font-medium">פעולות</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {currentRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10">
                        <p className="text-gray-500 text-base font-medium">לא נמצאו בקשות שירות העונות לסינון</p>
                      </td>
                    </tr>
                  ) : (
                    currentRequests.map((request, index) => {
                      // Get project and tenant info
                      const projectName = projects.find(p => p.id === request.project_id)?.name || '';
                      const tenantName = getTenantName(request.tenant_id);
                      const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
                      const displayIndex = (currentPage - 1) * requestsPerPage + index + 1;

                      // Get the Hebrew display values
                      const hebrewStatus = statusMapping[request.status as ServiceRequestStatus] || request.status;
                      const hebrewPriority = priorityMapping[request.priority as ServiceRequestPriority] || request.priority;

                      return (
                        <tr key={request.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{displayIndex}</td>
                          <td className="px-4 py-3 min-w-[180px]">
                            <div>
                              <p className="font-medium text-gray-900">{tenantName}</p>
                              <p className="text-xs text-gray-500">{projectName} | דירה {unitNumber}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 max-w-[200px] truncate">{request.title || 'ללא נושא'}</td>
                          <td className="px-4 py-3 text-gray-500">
                            {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                          </td>
                          <td className="px-4 py-3">
                            <div className="relative" ref={openDropdownId === request.id && dropdownType === 'priority' ? dropdownRef : null}>
                              <button
                                onClick={() => {
                                  setOpenDropdownId(openDropdownId === request.id ? null : request.id);
                                  setDropdownType('priority');
                                }}
                                className={`rounded-full border px-3 py-1 font-medium text-xs flex items-center gap-1 ${priorityClasses[hebrewPriority as PriorityType] || ''}`}
                              >
                                <i className={`fas fa-tag ${priorityIcons[hebrewPriority as PriorityType] || ''}`}></i>
                                {hebrewPriority}
                                <i className="fas fa-chevron-down ml-1 text-gray-400 text-xs"></i>
                              </button>
                              <div className={`absolute bg-white shadow-lg rounded-lg p-2 w-32 z-10 mt-1 right-0 ${openDropdownId === request.id && dropdownType === 'priority' ? 'block' : 'hidden'}`}>
                                {(['דחוף', 'בינוני', 'נמוך'] as PriorityType[]).map((priority) => (
                                  <button
                                    key={priority}
                                    onClick={() => {
                                      handlePriorityChange(request.id, priority);
                                      setOpenDropdownId(null);
                                    }}
                                    className={`w-full text-right px-3 py-2 rounded-md text-sm ${hebrewPriority === priority ? 'bg-gray-100' : ''} hover:bg-gray-50`}
                                  >
                                    {priority}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="relative" ref={openDropdownId === request.id && dropdownType === 'status' ? dropdownRef : null}>
                              <button
                                onClick={() => {
                                  setOpenDropdownId(openDropdownId === request.id ? null : request.id);
                                  setDropdownType('status');
                                }}
                                className={`rounded-full border px-3 py-1 font-medium text-xs flex items-center gap-1 ${statusClasses[hebrewStatus as StatusType] || ''}`}
                              >
                                <i className={`${statusIcons[hebrewStatus as StatusType] || ''} ${hebrewStatus === 'הושלם' ? 'text-green-600' :
                                    hebrewStatus === 'בטיפול' ? 'text-blue-600' :
                                      'text-yellow-600'
                                  }`}></i>
                                {hebrewStatus}
                                <i className="fas fa-chevron-down ml-1 text-gray-400 text-xs"></i>
                              </button>
                              <div className={`absolute bg-white shadow-lg rounded-lg p-2 w-32 z-10 mt-1 right-0 ${openDropdownId === request.id && dropdownType === 'status' ? 'block' : 'hidden'}`}>
                                {(['ממתין', 'בטיפול', 'הושלם', 'בוטל'] as StatusType[]).map((status) => (
                                  <button
                                    key={status}
                                    onClick={() => {
                                      handleStatusChange(request.id, status);
                                      setOpenDropdownId(null);
                                    }}
                                    className={`w-full text-right px-3 py-2 rounded-md text-sm ${hebrewStatus === status ? 'bg-gray-100' : ''} hover:bg-gray-50`}
                                  >
                                    {status}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={() => handleViewRequest(request.id)}
                                className="w-8 h-8 rounded-full text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-colors"
                              >
                                <i className="fas fa-eye"></i>
                              </button>
                              <button
                                onClick={() => handleDeleteRequest(request.id)}
                                className="w-8 h-8 rounded-full text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
              <div className="text-gray-600">
                מציג {currentRequests.length} מתוך {filteredRequests.length} בקשות
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:border-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-left"></i>
                </button>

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
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${currentPage === pageNum
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                          : 'border border-gray-300 hover:border-blue-400'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:border-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Service Request Details Modal */}
        {showDetailsModal && selectedRequestId && (
          <RequestDetailsModal
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedRequestId(null);
            }}
            request={serviceRequests.find(req => req.id === selectedRequestId)}
          />
        )}
      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
