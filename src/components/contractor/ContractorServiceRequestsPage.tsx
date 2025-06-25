
import { useAuth } from '@/hooks/useAuth';
import { useServiceRequests, useUpdateServiceRequest } from '@/hooks/useServiceRequests';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Database } from '@/integrations/supabase/types';
import { AlertTriangle, CheckCircle2, Clock, FileText } from 'lucide-react';
import { getStatusInfo, getCategoryName, getPriorityName, getPriorityColor, formatDate } from '@/lib/serviceRequestUtils';
import { LoadingButton, TableSkeleton } from '@/components/ui/loading-states';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  const { data: serviceRequests = [], isLoading } = useServiceRequests(profile?.id);
  const updateRequestMutation = useUpdateServiceRequest();

  // Calculate stats
  const pendingRequests = serviceRequests.filter(r => r.status === 'pending').length;
  const inProgressRequests = serviceRequests.filter(r => r.status === 'in_progress').length;
  const completedRequests = serviceRequests.filter(r => r.status === 'completed').length;
  const totalRequests = serviceRequests.length;

  const getPriorityBadge = (priority: string) => {
    const priorityName = getPriorityName(priority);
    const priorityColor = getPriorityColor(priority);
    return <Badge className={priorityColor}>{priorityName}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const statusInfo = getStatusInfo(status);
    return <Badge className={statusInfo.color}>{statusInfo.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="text-right">
          <div className="h-8 w-48 bg-muted animate-pulse rounded mb-2"></div>
          <div className="h-5 w-64 bg-muted animate-pulse rounded"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 w-20 bg-muted animate-pulse rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 w-12 bg-muted animate-pulse rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <div className="h-6 w-24 bg-muted animate-pulse rounded"></div>
          </CardHeader>
          <CardContent>
            <TableSkeleton rows={6} columns={6} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="text-right">
        <h1 className="text-3xl font-bold text-gray-900">פניות שירות</h1>
        <p className="text-gray-600 mt-2">נהל את כל פניות השירות מהדיירים שלך</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-right">סה"כ פניות</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-right">{totalRequests}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-right">ממתינות</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 text-right">{pendingRequests}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-right">בטיפול</CardTitle>
            <AlertTriangle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 text-right">{inProgressRequests}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-right">הושלמו</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 text-right">{completedRequests}</div>
          </CardContent>
        </Card>
      </div>

      {/* Service Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-right">כל הפניות</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-right p-3 font-medium">כותרת</th>
                  <th className="text-right p-3 font-medium">קטגוריה</th>
                  <th className="text-right p-3 font-medium">סטטוס</th>
                  <th className="text-right p-3 font-medium">עדיפות</th>
                  <th className="text-right p-3 font-medium">תאריך</th>
                  <th className="text-right p-3 font-medium">פעולות</th>
                </tr>
              </thead>
              <tbody>
                {serviceRequests.map((request) => (
                  <tr key={request.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 text-right">
                      <div>
                        <div className="font-medium text-right">{request.title}</div>
                        <div className="text-sm text-gray-500 text-right truncate max-w-xs">
                          {request.description}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-right">{getCategoryName(request.category)}</td>
                    <td className="p-3">
                      <div className="flex justify-end" dir="rtl">
                        <Select
                          value={request.status}
                          onValueChange={(value) => 
                            updateRequestMutation.mutate({ 
                              id: request.id, 
                              updates: { status: value as any } 
                            })
                          }
                          disabled={updateRequestMutation.isPending}
                          dir="rtl"
                        >
                          <SelectTrigger className="w-32 text-right flex-row-reverse">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="text-right" align="end">
                            <SelectItem value="pending" className="text-right justify-end">ממתין</SelectItem>
                            <SelectItem value="in_progress" className="text-right justify-end">בטיפול</SelectItem>
                            <SelectItem value="completed" className="text-right justify-end">הושלם</SelectItem>
                            <SelectItem value="cancelled" className="text-right justify-end">בוטל</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end" dir="rtl">
                        <Select
                          value={request.priority}
                          onValueChange={(value) => 
                            updateRequestMutation.mutate({ 
                              id: request.id, 
                              updates: { priority: value as any } 
                            })
                          }
                          disabled={updateRequestMutation.isPending}
                          dir="rtl"
                        >
                          <SelectTrigger className="w-24 text-right flex-row-reverse">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="text-right" align="end">
                            <SelectItem value="low" className="text-right justify-end">נמוך</SelectItem>
                            <SelectItem value="medium" className="text-right justify-end">בינוני</SelectItem>
                            <SelectItem value="high" className="text-right justify-end">גבוה</SelectItem>
                            <SelectItem value="urgent" className="text-right justify-end">דחוף</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-gray-500 text-right">
                      {formatDate(request.created_at || '')}
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end">
                        <LoadingButton 
                          loading={false}
                          variant="outline" 
                          size="sm"
                        >
                          פרטים
                        </LoadingButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {serviceRequests.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                אין פניות שירות כרגע
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorServiceRequestsPage;
