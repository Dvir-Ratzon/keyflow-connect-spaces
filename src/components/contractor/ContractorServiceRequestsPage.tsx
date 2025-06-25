
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useServiceRequests, useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Search, 
  Filter, 
  Eye, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  FileText,
  CalendarDays,
  User,
  Edit3,
  MessageSquare
} from 'lucide-react';
import { Database } from '@/integrations/supabase/types';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { formatDate } from '@/lib/serviceRequestUtils';
import { toast } from 'sonner';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  const { data: serviceRequests = [], isLoading } = useServiceRequests(profile?.id);
  const updateRequestMutation = useUpdateServiceRequest();
  
  // State for filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Status mapping
  const getStatusInfo = (status: string) => {
    const statusMap = {
      pending: { 
        label: 'ממתין', 
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        icon: Clock
      },
      in_progress: { 
        label: 'בטיפול', 
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: AlertTriangle
      },
      completed: { 
        label: 'הושלם', 
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: CheckCircle2
      },
      cancelled: { 
        label: 'בוטל', 
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: XCircle
      }
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.pending;
  };

  // Priority mapping
  const getPriorityInfo = (priority: string) => {
    const priorityMap = {
      low: { label: 'נמוך', color: 'bg-gray-100 text-gray-700' },
      medium: { label: 'בינוני', color: 'bg-yellow-100 text-yellow-700' },
      high: { label: 'גבוה', color: 'bg-orange-100 text-orange-700' },
      urgent: { label: 'דחוף', color: 'bg-red-100 text-red-700' }
    };
    return priorityMap[priority as keyof typeof priorityMap] || priorityMap.medium;
  };

  // Category mapping
  const getCategoryName = (category: string) => {
    const categories: Record<string, string> = {
      electricity: 'חשמל',
      plumbing: 'אינסטלציה',
      hvac: 'מיזוג אוויר',
      gas: 'גז',
      dampness: 'רטיבות',
      windows: 'חלונות',
      doors: 'דלתות',
      cleaning: 'ניקיון',
      painting: 'צביעה',
      other: 'אחר'
    };
    return categories[category] || category;
  };

  // Filter requests
  const filteredRequests = serviceRequests.filter(request => {
    if (statusFilter !== 'all' && request.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && request.priority !== priorityFilter) return false;
    if (categoryFilter !== 'all' && request.category !== categoryFilter) return false;
    if (searchTerm && !request.title.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !request.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  // Calculate stats
  const stats = {
    total: serviceRequests.length,
    pending: serviceRequests.filter(r => r.status === 'pending').length,
    in_progress: serviceRequests.filter(r => r.status === 'in_progress').length,
    completed: serviceRequests.filter(r => r.status === 'completed').length
  };

  // Handle status update
  const handleStatusUpdate = (requestId: string, newStatus: string) => {
    updateRequestMutation.mutate({ 
      id: requestId, 
      updates: { status: newStatus as any } 
    });
  };

  // Handle priority update
  const handlePriorityUpdate = (requestId: string, newPriority: string) => {
    updateRequestMutation.mutate({ 
      id: requestId, 
      updates: { priority: newPriority as any } 
    });
  };

  // Handle view details
  const handleViewDetails = (requestId: string) => {
    toast.success('פותח פרטי הפנייה...');
    // TODO: Implement details modal
  };

  // Handle add comment
  const handleAddComment = (requestId: string) => {
    toast.success('פותח תגובות...');
    // TODO: Implement comments modal
  };

  return (
    <LoadingOverlay isLoading={isLoading} message="טוען פניות...">
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <div className="text-right">
          <h1 className="text-3xl font-bold text-gray-900">פניות שירות</h1>
          <p className="text-gray-600 mt-2">נהל את כל פניות השירות מהדיירים שלך</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-r-4 border-r-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-right">סה"כ פניות</CardTitle>
              <FileText className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600 text-right">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="border-r-4 border-r-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-right">ממתינות</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600 text-right">{stats.pending}</div>
            </CardContent>
          </Card>

          <Card className="border-r-4 border-r-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-right">בטיפול</CardTitle>
              <AlertTriangle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600 text-right">{stats.in_progress}</div>
            </CardContent>
          </Card>

          <Card className="border-r-4 border-r-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-right">הושלמו</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 text-right">{stats.completed}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-right flex items-center gap-2">
              <Filter className="h-5 w-5" />
              סינון וחיפוש
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="חיפוש פניות..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 text-right"
                />
              </div>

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

              {/* Category Filter */}
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="קטגוריה" />
                </SelectTrigger>
                <SelectContent>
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

              {/* Clear Filters */}
              <Button 
                variant="outline" 
                onClick={() => {
                  setStatusFilter('all');
                  setPriorityFilter('all');
                  setCategoryFilter('all');
                  setSearchTerm('');
                }}
                className="text-right"
              >
                נקה סינון
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Professional Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-right">
              כל הפניות ({filteredRequests.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">אין פניות שירות התואמות לסינון</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right font-semibold">כותרת</TableHead>
                      <TableHead className="text-right font-semibold">קטגוריה</TableHead>
                      <TableHead className="text-right font-semibold">עדיפות</TableHead>
                      <TableHead className="text-right font-semibold">סטטוס</TableHead>
                      <TableHead className="text-right font-semibold">תאריך יצירה</TableHead>
                      <TableHead className="text-right font-semibold">עדכן סטטוס</TableHead>
                      <TableHead className="text-right font-semibold">עדכן עדיפות</TableHead>
                      <TableHead className="text-right font-semibold">פעולות</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.map((request) => {
                      const statusInfo = getStatusInfo(request.status || 'pending');
                      const priorityInfo = getPriorityInfo(request.priority || 'medium');
                      const StatusIcon = statusInfo.icon;

                      return (
                        <TableRow key={request.id} className="hover:bg-gray-50/50">
                          <TableCell className="font-medium text-right max-w-[200px]">
                            <div>
                              <div className="font-semibold text-gray-900">{request.title}</div>
                              <div className="text-sm text-gray-500 mt-1 truncate">
                                {request.description}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-sm bg-gray-100 px-2 py-1 rounded-md">
                              {getCategoryName(request.category)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge className={priorityInfo.color} variant="outline">
                              {priorityInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge className={statusInfo.color} variant="outline">
                              <StatusIcon className="h-3 w-3 ml-1" />
                              {statusInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm text-gray-600">
                            <div className="flex items-center gap-1 justify-end">
                              <CalendarDays className="h-4 w-4" />
                              {formatDate(request.created_at || '')}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Select
                              value={request.status || 'pending'}
                              onValueChange={(value) => handleStatusUpdate(request.id, value)}
                              disabled={updateRequestMutation.isPending}
                            >
                              <SelectTrigger className="w-[120px] text-right text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">ממתין</SelectItem>
                                <SelectItem value="in_progress">בטיפול</SelectItem>
                                <SelectItem value="completed">הושלם</SelectItem>
                                <SelectItem value="cancelled">בוטל</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <Select
                              value={request.priority || 'medium'}
                              onValueChange={(value) => handlePriorityUpdate(request.id, value)}
                              disabled={updateRequestMutation.isPending}
                            >
                              <SelectTrigger className="w-[100px] text-right text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="urgent">דחוף</SelectItem>
                                <SelectItem value="high">גבוה</SelectItem>
                                <SelectItem value="medium">בינוני</SelectItem>
                                <SelectItem value="low">נמוך</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1 justify-end">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewDetails(request.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleAddComment(request.id)}
                                className="h-8 w-8 p-0"
                              >
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </LoadingOverlay>
  );
};

export default ContractorServiceRequestsPage;
