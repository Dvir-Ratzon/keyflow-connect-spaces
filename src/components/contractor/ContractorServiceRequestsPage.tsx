
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useServiceRequests, useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Eye,
  FileText,
  CalendarDays,
  User,
  MessageSquare,
  Tag,
  Hash,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Info,
  Check,
  CircleDot,
  Hourglass,
  Ban,
  ClipboardList,
  Trash2,
  Send,
  Clock,
  ChevronDown
} from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { getStatusInfo, getPriorityInfo, getCategoryName, formatDate } from '@/lib/statusUtils';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  const { data: serviceRequests = [], isLoading } = useServiceRequests(profile?.id);
  const { data: projects = [] } = useContractorProjects(profile?.id);
  const updateRequestMutation = useUpdateServiceRequest();

  // State for filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [requestsPerPage] = useState(10);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [isRequestDetailsModalOpen, setIsRequestDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);

  // Fetch tenant profiles for displaying names
  const { data: tenantProfiles = [] } = useQuery({
    queryKey: ['tenant-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('role', 'tenant');
      
      if (error) throw error;
      return data || [];
    }
  });

  const getTenantName = (tenantId: string) => {
    const tenant = tenantProfiles.find(t => t.id === tenantId);
    return tenant?.full_name || 'דייר לא ידוע';
  };

  // Filter requests
  const filteredRequests = serviceRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'all' || request.category === categoryFilter;
    const matchesProject = selectedProject === 'all' || request.project_id === selectedProject;
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesProject;
  }).sort((a, b) => {
    const dateA = new Date(a.created_at || '').getTime();
    const dateB = new Date(b.created_at || '').getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  // Pagination
  const indexOfLastRequest = currentPage * requestsPerPage;
  const indexOfFirstRequest = indexOfLastRequest - requestsPerPage;
  const currentRequests = filteredRequests.slice(indexOfFirstRequest, indexOfLastRequest);
  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  // Handle view details
  const handleViewRequestDetails = (request: ServiceRequest) => {
    setSelectedRequest(request);
    setIsRequestDetailsModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const info = getStatusInfo(status);
    return (
      <Badge className={`${info.bgColor} border-0 text-xs font-medium px-2 py-1 rounded-md`}>
        {info.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const info = getPriorityInfo(priority);
    return (
      <Badge className={`${info.bgColor} border-0 text-xs font-medium px-2 py-1 rounded-md`}>
        {info.label}
      </Badge>
    );
  };

  return (
    <LoadingOverlay isLoading={isLoading} message="טוען פניות...">
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  שלום, {profile?.full_name || profile?.company_name || 'קבלן'}!
                </h1>
                <p className="text-gray-600 text-sm">ברוך הבא לפלטפורמת ניהול הדיירים שלך</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Select value={selectedProject} onValueChange={setSelectedProject} dir="rtl">
                <SelectTrigger className="w-48 bg-white border-gray-200">
                  <SelectValue placeholder="כל הפרויקטים" />
                  <ChevronDown className="w-4 h-4" />
                </SelectTrigger>
                <SelectContent align="end" dir="rtl">
                  <SelectItem value="all">כל הפרויקטים</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow-sm">
                <Plus className="w-4 h-4 ml-2" />
                בקשה חדשה
              </Button>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <Card className="mb-6 bg-white shadow-sm border-gray-200">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Input
                  placeholder="חיפוש בבקשות..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                  dir="rtl"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter} dir="rtl">
                <SelectTrigger>
                  <SelectValue placeholder="כל הסטטוסים" />
                </SelectTrigger>
                <SelectContent align="end" dir="rtl">
                  <SelectItem value="all">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending">ממתין</SelectItem>
                  <SelectItem value="in_progress">בטיפול</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                  <SelectItem value="cancelled">בוטל</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter} dir="rtl">
                <SelectTrigger>
                  <SelectValue placeholder="כל העדיפויות" />
                </SelectTrigger>
                <SelectContent align="end" dir="rtl">
                  <SelectItem value="all">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent">דחוף</SelectItem>
                  <SelectItem value="high">גבוה</SelectItem>
                  <SelectItem value="medium">בינוני</SelectItem>
                  <SelectItem value="low">נמוך</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter} dir="rtl">
                <SelectTrigger>
                  <SelectValue placeholder="כל הקטגוריות" />
                </SelectTrigger>
                <SelectContent align="end" dir="rtl">
                  <SelectItem value="all">כל הקטגוריות</SelectItem>
                  <SelectItem value="electricity">חשמל</SelectItem>
                  <SelectItem value="plumbing">אינסטלציה</SelectItem>
                  <SelectItem value="hvac">מיזוג אוויר</SelectItem>
                  <SelectItem value="gas">גז</SelectItem>
                  <SelectItem value="dampness">רטיבות</SelectItem>
                  <SelectItem value="windows">חלונות</SelectItem>
                  <SelectItem value="doors">דלתות</SelectItem>
                  <SelectItem value="cleaning">ניקיון</SelectItem>
                  <SelectItem value="painting">צביעה</SelectItem>
                  <SelectItem value="other">אחר</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as 'newest' | 'oldest')} dir="rtl">
                <SelectTrigger>
                  <SelectValue placeholder="מיון לפי תאריך" />
                </SelectTrigger>
                <SelectContent align="end" dir="rtl">
                  <SelectItem value="newest">החדשים ביותר</SelectItem>
                  <SelectItem value="oldest">הישנים ביותר</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Table Section */}
        <Card className="bg-white shadow-sm border-gray-200">
          <CardHeader className="border-b border-gray-100 bg-gray-50">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5" />
              ניהול בקשות שירות
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
              <div className="col-span-1 text-center">מס׳</div>
              <div className="col-span-2 text-right">דייר</div>
              <div className="col-span-3 text-right">נושא הבקשה</div>
              <div className="col-span-1 text-center">תאריך</div>
              <div className="col-span-2 text-center">סטטוס</div>
              <div className="col-span-1 text-center">עדיפות</div>
              <div className="col-span-2 text-center">פעולות</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-100">
              {currentRequests.length > 0 ? (
                currentRequests.map((request, index) => (
                  <div key={request.id} className="grid grid-cols-12 gap-4 p-4 hover:bg-gray-50 transition-colors">
                    <div className="col-span-1 flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {(currentPage - 1) * requestsPerPage + index + 1}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center text-right">
                      <span className="text-sm font-medium text-gray-900">
                        {getTenantName(request.tenant_id)}
                      </span>
                    </div>

                    <div className="col-span-3 flex items-center text-right">
                      <div className="w-full">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">
                          {request.title}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                          {getCategoryName(request.category)}
                        </p>
                      </div>
                    </div>

                    <div className="col-span-1 flex items-center justify-center">
                      <span className="text-xs text-gray-600">
                        {formatDate(request.created_at || '')}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center justify-center">
                      {getStatusBadge(request.status || 'pending')}
                    </div>

                    <div className="col-span-1 flex items-center justify-center">
                      {getPriorityBadge(request.priority || 'medium')}
                    </div>

                    <div className="col-span-2 flex items-center justify-center gap-2">
                      <Button
                        size="sm"
                        className="w-8 h-8 p-0 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                        onClick={() => handleViewRequestDetails(request)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="w-8 h-8 p-0 bg-red-600 hover:bg-red-700 text-white rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-medium text-gray-900 mb-1">לא נמצאו בקשות</p>
                      <p className="text-sm text-gray-500">לא נמצאו בקשות התואמות את החיפוש או הסינון שלך</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pagination */}
        {filteredRequests.length > requestsPerPage && (
          <div className="flex justify-center items-center gap-2 mt-6">
            <Button
              variant="outline"
              size="icon"
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-full w-10 h-10"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i + 1}
                variant={currentPage === i + 1 ? 'default' : 'outline'}
                size="icon"
                onClick={() => paginate(i + 1)}
                className={`rounded-full w-10 h-10 ${currentPage === i + 1 ? 'bg-blue-600 text-white' : ''}`}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-full w-10 h-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </div>
        )}

        {/* Request Details Modal */}
        <Dialog open={isRequestDetailsModalOpen} onOpenChange={setIsRequestDetailsModalOpen}>
          <DialogContent className="max-w-2xl" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-right flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                פרטי בקשת שירות
              </DialogTitle>
            </DialogHeader>

            {selectedRequest && (
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">כותרת</Label>
                    <p className="text-gray-900 mt-1">{selectedRequest.title}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">דייר</Label>
                    <p className="text-gray-900 mt-1">{getTenantName(selectedRequest.tenant_id)}</p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700">תיאור</Label>
                  <p className="text-gray-900 mt-1 whitespace-pre-wrap">
                    {selectedRequest.description || 'אין תיאור'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">סטטוס</Label>
                    <div className="mt-1">
                      {getStatusBadge(selectedRequest.status || 'pending')}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">עדיפות</Label>
                    <div className="mt-1">
                      {getPriorityBadge(selectedRequest.priority || 'medium')}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">קטגוריה</Label>
                    <p className="text-gray-900 mt-1">{getCategoryName(selectedRequest.category)}</p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700">תאריך יצירה</Label>
                  <p className="text-gray-900 mt-1">{formatDate(selectedRequest.created_at || '')}</p>
                </div>

                {selectedRequest.image_url && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700">תמונה</Label>
                    <img 
                      src={selectedRequest.image_url} 
                      alt="תמונת הבקשה" 
                      className="mt-2 max-w-full h-auto rounded-lg border max-h-64"
                    />
                  </div>
                )}
              </div>
            )}

            <DialogFooter className="flex gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsRequestDetailsModalOpen(false)}
              >
                סגור
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </LoadingOverlay>
  );
};

export default ContractorServiceRequestsPage;
