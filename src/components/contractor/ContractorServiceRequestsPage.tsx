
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
  Trash2,
  Calendar,
  Plus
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
  const [statusFilter, setStatusFilter] = useState<string>('כל הסטטוסים');
  const [priorityFilter, setPriorityFilter] = useState<string>('כל העדיפויות');
  const [searchTerm, setSearchTerm] = useState('');

  // Status mapping
  const getStatusInfo = (status: string) => {
    const statusMap = {
      pending: { 
        label: 'ממתין', 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      },
      in_progress: { 
        label: 'בטיפול', 
        color: 'bg-blue-100 text-blue-800 border-blue-200',
      },
      completed: { 
        label: 'הושלם', 
        color: 'bg-green-100 text-green-800 border-green-200',
      },
      cancelled: { 
        label: 'בוטל', 
        color: 'bg-red-100 text-red-800 border-red-200',
      }
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.pending;
  };

  // Priority mapping
  const getPriorityInfo = (priority: string) => {
    const priorityMap = {
      low: { label: 'נמוך', color: 'bg-green-100 text-green-700 border-green-200' },
      medium: { label: 'בינוני', color: 'bg-orange-100 text-orange-700 border-orange-200' },
      high: { label: 'גבוה', color: 'bg-red-100 text-red-700 border-red-200' },
      urgent: { label: 'דחוף', color: 'bg-red-200 text-red-800 border-red-300' }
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
    if (statusFilter !== 'כל הסטטוסים') {
      const statusMapping: Record<string, string> = {
        'ממתין': 'pending',
        'בטיפול': 'in_progress', 
        'הושלם': 'completed',
        'בוטל': 'cancelled'
      };
      if (request.status !== statusMapping[statusFilter]) return false;
    }
    
    if (priorityFilter !== 'כל העדיפויות') {
      const priorityMapping: Record<string, string> = {
        'דחוף': 'urgent',
        'גבוה': 'high',
        'בינוני': 'medium',
        'נמוך': 'low'
      };
      if (request.priority !== priorityMapping[priorityFilter]) return false;
    }
    
    if (searchTerm && !request.title.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !request.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  // Handle delete request (placeholder)
  const handleDeleteRequest = (requestId: string) => {
    toast.success('בקשה נמחקה (דמה)');
  };

  // Handle view request (placeholder)
  const handleViewRequest = (requestId: string) => {
    toast.success('פותח פרטי הבקשה (דמה)');
  };

  return (
    <LoadingOverlay isLoading={isLoading} message="טוען בקשות...">
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="text-right">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="h-6 w-6 text-blue-600" />
              ניהול בקשות שירות
            </h1>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 ml-2" />
            בקשה חדשה
          </Button>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 text-gray-600">
            <Filter className="h-4 w-4" />
            <span className="text-sm font-medium">החדשים ביותר</span>
          </div>
          
          <div className="flex flex-1 gap-3">
            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 text-right">
                <SelectValue placeholder="כל הסטטוסים" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="כל הסטטוסים">כל הסטטוסים</SelectItem>
                <SelectItem value="ממתין">ממתין</SelectItem>
                <SelectItem value="בטיפול">בטיפול</SelectItem>
                <SelectItem value="הושלם">הושלם</SelectItem>
                <SelectItem value="בוטל">בוטל</SelectItem>
              </SelectContent>
            </Select>

            {/* Priority Filter */}
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-40 text-right">
                <SelectValue placeholder="כל העדיפויות" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="כל העדיפויות">כל העדיפויות</SelectItem>
                <SelectItem value="דחוף">דחוף</SelectItem>
                <SelectItem value="גבוה">גבוה</SelectItem>
                <SelectItem value="בינוני">בינוני</SelectItem>
                <SelectItem value="נמוך">נמוך</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Search */}
          <div className="relative w-80">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="חפש לפי נושא, דייר או דירה..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-right"
            />
          </div>
        </div>

        {/* Table */}
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">אין בקשות שירות התואמות לסינון</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="text-right font-semibold text-gray-700">מס'</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">דייר ודירה</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">נושא הבקשה</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">תאריך</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">סטטוס</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">עדיפות</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">פעולות</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.map((request, index) => {
                      const statusInfo = getStatusInfo(request.status || 'pending');
                      const priorityInfo = getPriorityInfo(request.priority || 'medium');

                      return (
                        <TableRow key={request.id} className="hover:bg-gray-50/50">
                          <TableCell className="font-medium text-center">{index + 1}</TableCell>
                          <TableCell className="text-right">
                            <div>
                              <div className="font-medium text-gray-900">שירה כהן</div>
                              <div className="text-sm text-gray-500">דירה {12 + index}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right max-w-[300px]">
                            <div>
                              <div className="font-medium text-gray-900">{request.title}</div>
                              <div className="text-sm text-gray-500 truncate">
                                {request.description}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-sm text-gray-600">
                            {formatDate(request.created_at || '')}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge className={statusInfo.color} variant="outline">
                              {statusInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge className={priorityInfo.color} variant="outline">
                              {priorityInfo.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1 justify-end">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteRequest(request.id)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleViewRequest(request.id)}
                                className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              >
                                <Eye className="h-4 w-4" />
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
