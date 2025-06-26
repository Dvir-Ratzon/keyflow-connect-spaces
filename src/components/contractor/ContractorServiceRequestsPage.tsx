import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Search, Filter, Eye, ChevronDown, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const updateServiceRequest = useUpdateServiceRequest();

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
      console.log('Attempting to delete request:', requestToDelete);

      const { error } = await supabase
        .from('service_requests')
        .delete()
        .eq('id', requestToDelete);

      if (error) {
        console.error('Supabase delete error:', error);
        throw error;
      }

      console.log('Delete successful');
      toast.success('הבקשה נמחקה בהצלחה');
      setShowDeleteModal(false);
      setRequestToDelete(null);
      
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
                    <SelectTrigger className="w-full h-11 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white text-right">
                      <SelectValue placeholder="בחר פרויקט..." />
                    </SelectTrigger>
                    <SelectContent className="text-right bg-white border border-gray-200 rounded-xl shadow-xl z-50" dir="rtl">
                      {projectsForFilter.map(project => (
                        <SelectItem key={project.id} value={project.id} className="text-right hover:bg-blue-50 cursor-pointer px-4 py-2">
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
                <SelectTrigger className="w-full md:w-48 h-11 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium text-right">
                  <SelectValue placeholder="כל הסטטוסים" />
                </SelectTrigger>
                <SelectContent className="text-right bg-white border border-gray-200 rounded-xl shadow-xl z-50" dir="rtl">
                  <SelectItem value="all" className="text-right hover:bg-blue-50 cursor-pointer">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending" className="text-right hover:bg-blue-50 cursor-pointer">ממתין</SelectItem>
                  <SelectItem value="in_progress" className="text-right hover:bg-blue-50 cursor-pointer">בטיפול</SelectItem>
                  <SelectItem value="completed" className="text-right hover:bg-blue-50 cursor-pointer">הושלם</SelectItem>
                  <SelectItem value="cancelled" className="text-right hover:bg-blue-50 cursor-pointer">בוטל</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full md:w-48 h-11 border border-gray-300 hover:border-blue-400 transition-all duration-300 rounded-xl text-sm font-medium text-right">
                  <SelectValue placeholder="כל העדיפויות" />
                </SelectTrigger>
                <SelectContent className="text-right bg-white border border-gray-200 rounded-xl shadow-xl z-50" dir="rtl">
                  <SelectItem value="all" className="text-right hover:bg-blue-50 cursor-pointer">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent" className="text-right hover:bg-blue-50 cursor-pointer">דחוף</SelectItem>
                  <SelectItem value="medium" className="text-right hover:bg-blue-50 cursor-pointer">בינוני</SelectItem>
                  <SelectItem value="low" className="text-right hover:bg-blue-50 cursor-pointer">נמוך</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="w-full md:w-48 h-11 rounded-xl text-sm flex items-center justify-center gap-2 text-right"
                onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : sortOrder === 'oldest' ? 'priority' : sortOrder === 'priority' ? 'tenant' : 'newest')}
              >
                {sortOrder === 'newest' ? 'החדשים ביותר' : 
                 sortOrder === 'oldest' ? 'הישנים ביותר' : 
                 sortOrder === 'priority' ? 'לפי עדיפות' : 'לפי דייר'}
              </Button>
            </div>

            {/* Enhanced Responsive Table with Perfect Alignment */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
              {/* Desktop Table View */}
              <div className="hidden lg:block">
                <div className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
                  <div className="grid grid-cols-12 gap-4 py-6 px-6 text-right">
                    <div className="col-span-1 text-sm font-bold text-gray-900 flex items-center justify-center min-w-[80px]">מס׳</div>
                    <div className="col-span-2 text-sm font-bold text-gray-900 flex items-center justify-end min-w-[200px]">דייר ודירה</div>
                    <div className="col-span-3 text-sm font-bold text-gray-900 flex items-center justify-end min-w-[250px]">נושא הבקשה</div>
                    <div className="col-span-2 text-sm font-bold text-gray-900 flex items-center justify-center min-w-[140px]">תאריך</div>
                    <div className="col-span-1 text-sm font-bold text-gray-900 flex items-center justify-center min-w-[120px]">סטטוס</div>
                    <div className="col-span-1 text-sm font-bold text-gray-900 flex items-center justify-center min-w-[120px]">עדיפות</div>
                    <div className="col-span-2 text-sm font-bold text-gray-900 flex items-center justify-center min-w-[180px]">פעולות</div>
                  </div>
                </div>

                <div className="divide-y divide-gray-200">
                  {currentRequests.length === 0 ? (
                    <div className="text-center py-12">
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
                        <div key={request.id} className="grid grid-cols-12 gap-4 py-6 px-6 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300 min-h-[80px]">
                          <div className="col-span-1 flex items-center justify-center min-w-[80px]">
                            <span className="text-sm font-medium text-gray-500 bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">{displayIndex}</span>
                          </div>
                          <div className="col-span-2 flex items-center justify-end min-w-[200px]">
                            <div className="text-right w-full">
                              <p className="text-sm font-semibold text-gray-900 text-right mb-1 leading-relaxed">{tenantName}</p>
                              <p className="text-xs text-gray-500 text-right leading-relaxed">דירה {unitNumber}</p>
                            </div>
                          </div>
                          <div className="col-span-3 flex items-center justify-end min-w-[250px]">
                            <div className="text-right w-full">
                              <p className="text-sm font-semibold text-gray-900 line-clamp-1 text-right mb-1 leading-relaxed">{request.title || 'ללא נושא'}</p>
                              <p className="text-xs text-gray-500 line-clamp-2 text-right leading-relaxed">{request.description}</p>
                            </div>
                          </div>
                          <div className="col-span-2 flex items-center justify-center min-w-[140px]">
                            <div className="text-center">
                              <p className="text-sm font-medium text-gray-900 leading-relaxed">
                                {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                              </p>
                              <p className="text-xs text-gray-500 leading-relaxed">
                                {new Date(request.created_at || '').toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                          
                          {/* Status Popover */}
                          <div className="col-span-1 flex items-center justify-center min-w-[120px]">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className={`border px-4 py-3 text-xs rounded-full font-medium flex items-center gap-2 min-h-[36px] ${statusClasses[hebrewStatus as keyof typeof statusClasses] || 'bg-gray-50 text-gray-700 border-gray-200'}`}
                                >
                                  <ChevronDown className="w-3 h-3" />
                                  <span>{hebrewStatus}</span>
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-36 p-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50" align="center" dir="rtl">
                                <div className="space-y-1">
                                  {(['ממתין', 'בטיפול', 'הושלם', 'בוטל']).map((status) => (
                                    <Button
                                      key={status}
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleStatusChange(request.id, status === 'ממתין' ? 'pending' : status === 'בטיפול' ? 'in_progress' : status === 'הושלם' ? 'completed' : 'cancelled')}
                                      className={`w-full justify-end text-sm text-right hover:bg-gray-50 ${hebrewStatus === status ? 'bg-blue-50 text-blue-700' : ''}`}
                                    >
                                      {status}
                                    </Button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          {/* Priority Popover */}
                          <div className="col-span-1 flex items-center justify-center min-w-[120px]">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className={`border px-4 py-3 text-xs rounded-full font-medium flex items-center gap-2 min-h-[36px] ${priorityClasses[hebrewPriority as keyof typeof priorityClasses] || 'bg-gray-50 text-gray-700 border-gray-200'}`}
                                >
                                  <ChevronDown className="w-3 h-3" />
                                  <span>{hebrewPriority}</span>
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-32 p-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50" align="center" dir="rtl">
                                <div className="space-y-1">
                                  {(['דחוף', 'בינוני', 'נמוך']).map((priority) => (
                                    <Button
                                      key={priority}
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handlePriorityChange(request.id, priority === 'דחוף' ? 'urgent' : priority === 'בינוני' ? 'medium' : 'low')}
                                      className={`w-full justify-end text-sm text-right hover:bg-gray-50 ${hebrewPriority === priority ? 'bg-blue-50 text-blue-700' : ''}`}
                                    >
                                      {priority}
                                    </Button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          {/* Action Buttons with Enhanced Spacing */}
                          <div className="col-span-2 flex items-center justify-center gap-3 min-w-[180px]">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewRequest(request.id)}
                              className="h-10 px-5 text-xs rounded-lg border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-400 transition-all duration-200 flex items-center gap-2"
                            >
                              <span className="text-xs font-medium">צפה בפרטים</span>
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDeleteModal(request.id)}
                              className="h-10 px-5 text-xs rounded-lg border border-red-300 text-red-700 bg-red-50 hover:bg-red-100 hover:border-red-400 transition-all duration-200 flex items-center gap-2"
                            >
                              <span className="text-xs font-medium">מחק</span>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden">
                <div className="divide-y divide-gray-200">
                  {currentRequests.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 text-base font-medium">לא נמצאו בקשות שירות העונות לסינון</p>
                    </div>
                  ) : (
                    currentRequests.map((request, index) => {
                      const tenantName = getTenantName(request.tenant_id);
                      const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
                      const displayIndex = (currentPage - 1) * requestsPerPage + index + 1;
                      const hebrewStatus = statusMapping[request.status as ServiceRequestStatus] || request.status;
                      const hebrewPriority = priorityMapping[request.priority as ServiceRequestPriority] || request.priority;

                      return (
                        <div key={request.id} className="p-6 bg-white hover:bg-gray-50 transition-colors">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="text-right">
                                <p className="text-lg font-semibold text-gray-900">{request.title || 'ללא נושא'}</p>
                                <p className="text-sm text-gray-500">{tenantName} • דירה {unitNumber}</p>
                              </div>
                              <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-gray-600">#{displayIndex}</span>
                              </div>
                            </div>
                            
                            <p className="text-sm text-gray-600 text-right line-clamp-2">{request.description}</p>
                            
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClasses[hebrewStatus as keyof typeof statusClasses] || ''}`}>
                                  {hebrewStatus}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityClasses[hebrewPriority as keyof typeof priorityClasses] || ''}`}>
                                  {hebrewPriority}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500">
                                {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                              </p>
                            </div>
                            
                            <div className="flex gap-3 pt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewRequest(request.id)}
                                className="flex-1 text-blue-700 border-blue-200 hover:bg-blue-50"
                              >
                                <Eye className="w-4 h-4 ml-2" />
                                צפה בפרטים
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openDeleteModal(request.id)}
                                className="text-red-700 border-red-200 hover:bg-red-50 px-4"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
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

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" dir="rtl">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 text-right">אישור מחיקה</h3>
                <p className="text-gray-600 text-right">
                  האם אתה בטוח שברצונך למחוק את בקשת השירות הזאת?
                </p>
                <p className="text-sm text-red-600 mt-2 text-right">
                  פעולה זו לא ניתנת לביטול
                </p>
              </div>
              
              <div className="flex gap-4 justify-center">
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
