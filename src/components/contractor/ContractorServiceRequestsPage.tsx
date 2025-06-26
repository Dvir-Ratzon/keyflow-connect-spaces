
import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Filter, Eye, Calendar, User, Building, FileText, AlertCircle, Clock, CheckCircle, XCircle, Pause } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import ServiceRequestDetailsModal from './service-requests/ServiceRequestDetailsModal';

type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];
type ServiceRequestPriority = Database['public']['Enums']['service_request_priority'];

// Hebrew mappings
const statusMapping: Record<ServiceRequestStatus, string> = {
  'pending': 'ממתין',
  'in_progress': 'בטיפול',
  'completed': 'הושלם',
  'cancelled': 'בוטל'
};

const priorityMapping: Record<ServiceRequestPriority, string> = {
  'urgent': 'דחוף',
  'high': 'גבוה',
  'medium': 'בינוני', 
  'low': 'נמוך'
};

// Status styling
const getStatusConfig = (status: string) => {
  const configs = {
    'ממתין': { 
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      icon: Clock,
      iconColor: 'text-yellow-600'
    },
    'בטיפול': { 
      color: 'bg-blue-100 text-blue-800 border-blue-300',
      icon: Pause,
      iconColor: 'text-blue-600'
    },
    'הושלם': { 
      color: 'bg-green-100 text-green-800 border-green-300',
      icon: CheckCircle,
      iconColor: 'text-green-600'
    },
    'בוטל': { 
      color: 'bg-gray-100 text-gray-800 border-gray-300',
      icon: XCircle,
      iconColor: 'text-gray-600'
    }
  };
  return configs[status as keyof typeof configs] || configs['ממתין'];
};

// Priority styling
const getPriorityConfig = (priority: string) => {
  const configs = {
    'דחוף': { 
      color: 'bg-red-100 text-red-800 border-red-300',
      iconColor: 'text-red-600'
    },
    'גבוה': { 
      color: 'bg-orange-100 text-orange-800 border-orange-300',
      iconColor: 'text-orange-600'
    },
    'בינוני': { 
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      iconColor: 'text-yellow-600'
    },
    'נמוך': { 
      color: 'bg-gray-100 text-gray-800 border-gray-300',
      iconColor: 'text-gray-600'
    }
  };
  return configs[priority as keyof typeof configs] || configs['בינוני'];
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
            const priorityValue = { 'דחוף': 4, 'גבוה': 3, 'בינוני': 2, 'נמוך': 1 };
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

  // Pagination
  const requestsPerPage = 10;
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

  const handleViewRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
    setShowDetailsModal(true);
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

  const contractorName = profile?.full_name || profile?.email?.split('@')[0] || 'קבלן';
  const projectsForFilter = [{ id: 'all', name: 'כל הפרויקטים' }, ...projects];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="container mx-auto p-6 max-w-7xl">
        
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                ניהול בקשות שירות
              </h1>
              <p className="text-gray-600">
                שלום {contractorName}, כאן תוכל לנהל את כל בקשות השירות מהדיירים
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-lg px-4 py-2">
                {filteredRequests.length} בקשות
              </Badge>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-right">
              <Filter className="w-5 h-5" />
              סינון וחיפוש
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              
              {/* Search */}
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="חפש בקשות..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 text-right"
                />
              </div>

              {/* Project Filter */}
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="בחר פרויקט" />
                </SelectTrigger>
                <SelectContent>
                  {projectsForFilter.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="סטטוס" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending">ממתין</SelectItem>
                  <SelectItem value="in_progress">בטיפול</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                  <SelectItem value="cancelled">בוטל</SelectItem>
                </SelectContent>
              </Select>

              {/* Priority Filter */}
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="עדיפות" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent">דחוף</SelectItem>
                  <SelectItem value="high">גבוה</SelectItem>
                  <SelectItem value="medium">בינוני</SelectItem>
                  <SelectItem value="low">נמוך</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort */}
              <Select value={sortOrder} onValueChange={setSortOrder as any}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="מיון" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">החדשים ביותר</SelectItem>
                  <SelectItem value="oldest">הישנים ביותר</SelectItem>
                  <SelectItem value="priority">לפי עדיפות</SelectItem>
                  <SelectItem value="tenant">לפי דייר</SelectItem>
                </SelectContent>
              </Select>

            </div>
          </CardContent>
        </Card>

        {/* Requests List */}
        <div className="space-y-4">
          {currentRequests.length === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">לא נמצאו בקשות</h3>
              <p className="text-gray-500">לא נמצאו בקשות שירות העונות לקריטריונים שנבחרו</p>
            </Card>
          ) : (
            currentRequests.map((request, index) => {
              const projectName = projects.find(p => p.id === request.project_id)?.name || '';
              const tenantName = getTenantName(request.tenant_id);
              const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
              const displayIndex = (currentPage - 1) * requestsPerPage + index + 1;

              const hebrewStatus = statusMapping[request.status as ServiceRequestStatus] || request.status;
              const hebrewPriority = priorityMapping[request.priority as ServiceRequestPriority] || request.priority;
              
              const statusConfig = getStatusConfig(hebrewStatus);
              const priorityConfig = getPriorityConfig(hebrewPriority);
              const StatusIcon = statusConfig.icon;

              return (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-12 gap-4 items-center">
                      
                      {/* Request Number */}
                      <div className="col-span-1">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">#{displayIndex}</span>
                        </div>
                      </div>

                      {/* Tenant & Unit Info */}
                      <div className="col-span-2">
                        <div className="flex items-center gap-2 mb-1">
                          <User className="w-4 h-4 text-gray-500" />
                          <span className="font-semibold text-gray-900">{tenantName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">דירה {unitNumber}</span>
                        </div>
                      </div>

                      {/* Request Details */}
                      <div className="col-span-4">
                        <h3 className="font-semibold text-gray-900 mb-1 text-right">
                          {request.title || 'ללא כותרת'}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-2 text-right">
                          {request.description}
                        </p>
                      </div>

                      {/* Date */}
                      <div className="col-span-1">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(request.created_at || '').toLocaleDateString('he-IL')}</span>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="col-span-2">
                        <Select value={request.status} onValueChange={(value) => handleStatusChange(request.id, value)}>
                          <SelectTrigger className={`w-full border ${statusConfig.color}`}>
                            <div className="flex items-center gap-2">
                              <StatusIcon className={`w-4 h-4 ${statusConfig.iconColor}`} />
                              <span>{hebrewStatus}</span>
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">ממתין</SelectItem>
                            <SelectItem value="in_progress">בטיפול</SelectItem>
                            <SelectItem value="completed">הושלם</SelectItem>
                            <SelectItem value="cancelled">בוטל</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Priority */}
                      <div className="col-span-1">
                        <Select value={request.priority} onValueChange={(value) => handlePriorityChange(request.id, value)}>
                          <SelectTrigger className={`w-full border ${priorityConfig.color}`}>
                            <div className="flex items-center gap-2">
                              <AlertCircle className={`w-4 h-4 ${priorityConfig.iconColor}`} />
                              <span>{hebrewPriority}</span>
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="urgent">דחוף</SelectItem>
                            <SelectItem value="high">גבוה</SelectItem>
                            <SelectItem value="medium">בינוני</SelectItem>
                            <SelectItem value="low">נמוך</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Actions */}
                      <div className="col-span-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewRequest(request.id)}
                          className="w-full"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>

                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              הקודם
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
                  variant={currentPage === pageNum ? "default" : "outline"}
                  className="w-10 h-10"
                >
                  {pageNum}
                </Button>
              );
            })}

            <Button
              variant="outline"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              הבא
            </Button>
          </div>
        )}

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
