import React, { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useOptimizedServiceRequests } from '@/hooks/useOptimizedServiceRequests';
import { useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Filter, Eye, Calendar, User, Building, FileText, AlertCircle, Clock, CheckCircle, XCircle, Pause, Phone, Mail, MapPin, Wrench, Zap, Droplets, Wind, Home, Paintbrush, Sparkles } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import ServiceRequestDetailsModal from './service-requests/ServiceRequestDetailsModal';

type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];
type ServiceRequestPriority = Database['public']['Enums']['service_request_priority'];

// Enhanced Hebrew mappings with icons
const statusMapping: Record<ServiceRequestStatus, { label: string; icon: string; }> = {
  'pending': { label: 'פתוח', icon: '👁' },
  'in_progress': { label: 'בטיפול', icon: '🕒' },
  'completed': { label: 'הושלם', icon: '✅' },
  'cancelled': { label: 'בוטל', icon: '❌' }
};

const priorityMapping: Record<ServiceRequestPriority, string> = {
  'urgent': 'דחוף',
  'high': 'גבוה',
  'medium': 'בינוני', 
  'low': 'נמוך'
};

const categoryMapping: Record<string, { label: string; icon: React.ComponentType<any> }> = {
  'electricity': { label: 'חשמל', icon: Zap },
  'plumbing': { label: 'אינסטלציה', icon: Droplets },
  'hvac': { label: 'מיזוג אוויר', icon: Wind },
  'gas': { label: 'גז', icon: Wrench },
  'dampness': { label: 'לחות', icon: Droplets },
  'windows': { label: 'חלונות', icon: Home },
  'doors': { label: 'דלתות', icon: Home },
  'cleaning': { label: 'ניקיון', icon: Sparkles },
  'painting': { label: 'צביעה', icon: Paintbrush },
  'other': { label: 'אחר', icon: Wrench }
};

// Enhanced status styling with more visual differentiation
const getStatusConfig = (status: string) => {
  const configs = {
    'פתוח': { 
      color: 'bg-amber-50 text-amber-800 border-amber-300 shadow-md',
      icon: Clock,
      iconColor: 'text-amber-600',
      bgGradient: 'bg-gradient-to-r from-amber-50 to-orange-50'
    },
    'בטיפול': { 
      color: 'bg-blue-50 text-blue-800 border-blue-300 shadow-md',
      icon: Pause,
      iconColor: 'text-blue-600',
      bgGradient: 'bg-gradient-to-r from-blue-50 to-indigo-50'
    },
    'הושלם': { 
      color: 'bg-green-50 text-green-800 border-green-300 shadow-md',
      icon: CheckCircle,
      iconColor: 'text-green-600',
      bgGradient: 'bg-gradient-to-r from-green-50 to-emerald-50'
    },
    'בוטל': { 
      color: 'bg-gray-50 text-gray-800 border-gray-300 shadow-md',
      icon: XCircle,
      iconColor: 'text-gray-600',
      bgGradient: 'bg-gradient-to-r from-gray-50 to-slate-50'
    }
  };
  return configs[status as keyof typeof configs] || configs['פתוח'];
};

// Enhanced priority styling
const getPriorityConfig = (priority: string) => {
  const configs = {
    'דחוף': { 
      color: 'bg-red-50 text-red-800 border-red-400 shadow-lg',
      iconColor: 'text-red-600',
      bgGradient: 'bg-gradient-to-r from-red-50 to-pink-50',
      pulse: 'animate-pulse'
    },
    'גבוה': { 
      color: 'bg-orange-50 text-orange-800 border-orange-300 shadow-md',
      iconColor: 'text-orange-600',
      bgGradient: 'bg-gradient-to-r from-orange-50 to-amber-50',
      pulse: ''
    },
    'בינוני': { 
      color: 'bg-yellow-50 text-yellow-800 border-yellow-300 shadow-sm',
      iconColor: 'text-yellow-600',
      bgGradient: 'bg-gradient-to-r from-yellow-50 to-amber-50',
      pulse: ''
    },
    'נמוך': { 
      color: 'bg-gray-50 text-gray-700 border-gray-200 shadow-sm',
      iconColor: 'text-gray-500',
      bgGradient: 'bg-gradient-to-r from-gray-50 to-slate-50',
      pulse: ''
    }
  };
  return configs[priority as keyof typeof configs] || configs['בינוני'];
};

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
  const projectsForFilter = [{ id: 'all', name: 'כל הפרויקטים' }, ...projects];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50" dir="rtl">
      <div className="container mx-auto p-6 max-w-7xl">
        
        {/* Enhanced Page Header */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-blue-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  ניהול בקשות שירות
                </h1>
                <p className="text-gray-600 text-lg">
                  שלום <span className="font-semibold text-blue-600">{contractorName}</span>, כאן תוכל לנהל את כל בקשות השירות מהדיירים
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4 rounded-xl text-center shadow-lg">
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <div className="text-sm">סה״כ בקשות</div>
                  </div>
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-4 rounded-xl text-center shadow-lg">
                    <div className="text-2xl font-bold">{stats.pending}</div>
                    <div className="text-sm">ממתינות</div>
                  </div>
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-4 rounded-xl text-center shadow-lg">
                    <div className="text-2xl font-bold">{stats.inProgress}</div>
                    <div className="text-sm">בטיפול</div>
                  </div>
                  <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-4 rounded-xl text-center shadow-lg animate-pulse">
                    <div className="text-2xl font-bold">{stats.urgent}</div>
                    <div className="text-sm">דחופות</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Filters Section */}
        <Card className="mb-8 shadow-xl border-2 border-gray-100">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-xl">
            <CardTitle className="flex items-center gap-3 text-right text-2xl">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Filter className="w-5 h-5 text-white" />
              </div>
              סינון וחיפוש מתקדם
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              
              {/* Enhanced Search */}
              <div className="relative lg:col-span-2">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="חפש בקשות, דיירים, תיאורים..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-12 text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm"
                />
              </div>

              {/* Project Filter */}
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
                  <SelectValue placeholder="בחר פרויקט" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-white border-2 shadow-2xl">
                  {projectsForFilter.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4" />
                        {project.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
                  <SelectValue placeholder="סטטוס" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-white border-2 shadow-2xl">
                  <SelectItem value="all">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending">👁 פתוח</SelectItem>
                  <SelectItem value="in_progress">🕒 בטיפול</SelectItem>
                  <SelectItem value="completed">✅ הושלם</SelectItem>
                  <SelectItem value="cancelled">❌ בוטל</SelectItem>
                </SelectContent>
              </Select>

              {/* Priority Filter */}
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
                  <SelectValue placeholder="עדיפות" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-white border-2 shadow-2xl">
                  <SelectItem value="all">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent">🔴 דחוף</SelectItem>
                  <SelectItem value="high">🟡 גבוה</SelectItem>
                  <SelectItem value="medium">🟢 בינוני</SelectItem>
                  <SelectItem value="low">⚪ נמוך</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort */}
              <Select value={sortOrder} onValueChange={setSortOrder as any}>
                <SelectTrigger className="text-right h-12 border-2 border-gray-200 focus:border-blue-500 shadow-sm">
                  <SelectValue placeholder="מיון" />
                </SelectTrigger>
                <SelectContent className="z-50 bg-white border-2 shadow-2xl">
                  <SelectItem value="newest">החדשים ביותר</SelectItem>
                  <SelectItem value="oldest">הישנים ביותר</SelectItem>
                  <SelectItem value="priority">לפי עדיפות</SelectItem>
                  <SelectItem value="tenant">לפי דייר</SelectItem>
                </SelectContent>
              </Select>

            </div>
          </CardContent>
        </Card>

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

              const hebrewStatus = statusMapping[request.status as ServiceRequestStatus]?.label || request.status;
              const statusEmoji = statusMapping[request.status as ServiceRequestStatus]?.icon || '👁';
              const hebrewPriority = priorityMapping[request.priority as ServiceRequestPriority] || request.priority;
              
              const statusConfig = getStatusConfig(hebrewStatus);
              const priorityConfig = getPriorityConfig(hebrewPriority);
              const categoryInfo = categoryMapping[request.category || 'other'];
              const CategoryIcon = categoryInfo.icon;

              return (
                <Card key={request.id} className={`hover:shadow-2xl transition-all duration-300 border-2 border-gray-100 ${priorityConfig.bgGradient} ${request.priority === 'urgent' ? 'ring-2 ring-red-300' : ''}`}>
                  <CardContent className="p-8">
                    
                    {/* Header with Request Number and Priority */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                          <span className="text-white font-bold text-lg">#{displayIndex}</span>
                        </div>
                        <div className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${priorityConfig.color} ${priorityConfig.pulse}`}>
                          <AlertCircle className={`w-4 h-4 inline-block ml-2 ${priorityConfig.iconColor}`} />
                          {hebrewPriority}
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-xl font-bold text-sm border-2 ${statusConfig.color}`}>
                        <span className="text-xl ml-2">{statusEmoji}</span>
                        {hebrewStatus}
                      </div>
                    </div>

                    {/* Tenant and Location Info */}
                    <div className="bg-white bg-opacity-60 rounded-xl p-4 mb-6 border border-gray-200">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-2 justify-end">
                            <span className="font-bold text-gray-900 text-lg">{tenantName}</span>
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                            <span className="text-gray-600">דירה {unitNumber}</span>
                            <Building className="w-4 h-4 text-gray-500" />
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-2 justify-end">
                            <span className="font-semibold text-gray-800">{projectName}</span>
                            <MapPin className="w-4 h-4 text-green-600" />
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                            <span className="text-gray-600">{categoryInfo.label}</span>
                            <CategoryIcon className="w-4 h-4 text-purple-600" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Request Title and Description */}
                    <div className="mb-6">
                      <h3 className="font-bold text-xl text-gray-900 mb-3 text-right line-clamp-2">
                        {request.title || 'ללא כותרת'}
                      </h3>
                      <p className="text-gray-700 text-right line-clamp-3 leading-relaxed bg-gray-50 p-4 rounded-lg">
                        {request.description}
                      </p>
                    </div>

                    {/* Date and Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">{new Date(request.created_at || '').toLocaleDateString('he-IL')}</span>
                      </div>
                      
                      <div className="flex gap-3">
                        {/* Status Update Button */}
                        <Select value={request.status} onValueChange={(value) => handleStatusChange(request.id, value)}>
                          <SelectTrigger className={`h-10 px-4 border-2 ${statusConfig.color} hover:shadow-lg transition-all`}>
                            <span className="text-lg ml-1">{statusEmoji}</span>
                            <span>{hebrewStatus}</span>
                          </SelectTrigger>
                          <SelectContent className="z-50 bg-white border-2 shadow-2xl">
                            <SelectItem value="pending">👁 פתוח</SelectItem>
                            <SelectItem value="in_progress">🕒 בטיפול</SelectItem>
                            <SelectItem value="completed">✅ הושלם</SelectItem>
                            <SelectItem value="cancelled">❌ בוטל</SelectItem>
                          </SelectContent>
                        </Select>

                        {/* View Details Button */}
                        <Button
                          onClick={() => handleViewRequest(request.id)}
                          className="h-10 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                          <Eye className="w-4 h-4 ml-2" />
                          צפייה מלאה
                        </Button>
                      </div>
                    </div>

                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Enhanced Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-12 bg-white p-6 rounded-2xl shadow-xl border-2 border-gray-100">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="h-12 px-6 border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all"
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
                  className={`w-12 h-12 border-2 transition-all ${
                    currentPage === pageNum 
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg' 
                      : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
                  }`}
                >
                  {pageNum}
                </Button>
              );
            })}

            <Button
              variant="outline"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="h-12 px-6 border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all"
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
