
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Database } from '@/integrations/supabase/types';
import { AlertTriangle, CheckCircle2, Clock, FileText } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();

  const { data: serviceRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ["contractor-service-requests", profile?.id],
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (!profile?.id || profile.role !== 'contractor') {
        return [];
      }

      const { data: requestsData, error: requestsError } = await supabase
        .from('service_requests')
        .select('*')
        .eq('contractor_id', profile.id)
        .order('created_at', { ascending: false });

      if (requestsError) {
        console.error('Error fetching service requests:', requestsError);
        throw requestsError;
      }

      return requestsData || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["contractor-projects", profile?.id],
    queryFn: async (): Promise<Project[]> => {
      if (!profile?.id) return [];
      
      const { data: projects, error: projectsError } = await supabase
        .from("projects")
        .select("*")
        .eq("contractor_id", profile.id)
        .order('created_at', { ascending: false });
        
      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        throw projectsError;
      }
      
      return projects || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  // Mutation for updating service request status and priority
  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<ServiceRequest> }) => {
      const { error } = await supabase
        .from('service_requests')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contractor-service-requests"] });
      toast.success('הפנייה עודכנה בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating service request:', error);
      toast.error('שגיאה בעדכון הפנייה');
    },
  });

  const isLoading = requestsLoading || projectsLoading;

  // Calculate stats
  const pendingRequests = serviceRequests.filter(r => r.status === 'pending').length;
  const inProgressRequests = serviceRequests.filter(r => r.status === 'in_progress').length;
  const completedRequests = serviceRequests.filter(r => r.status === 'completed').length;
  const totalRequests = serviceRequests.length;

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive">דחוף</Badge>;
      case 'high':
        return <Badge className="bg-orange-100 text-orange-800">גבוה</Badge>;
      case 'medium':
        return <Badge variant="secondary">בינוני</Badge>;
      case 'low':
        return <Badge variant="outline">נמוך</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">ממתין</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800">בטיפול</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">הושלם</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">בוטל</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">פניות שירות</h1>
        <p className="text-gray-600 mt-2">נהל את כל פניות השירות מהדיירים שלך</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">סה"כ פניות</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ממתינות</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{pendingRequests}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">בטיפול</CardTitle>
            <AlertTriangle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{inProgressRequests}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">הושלמו</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedRequests}</div>
          </CardContent>
        </Card>
      </div>

      {/* Service Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>כל הפניות</CardTitle>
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
                    <td className="p-3">
                      <div>
                        <div className="font-medium">{request.title}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {request.description}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">{request.category}</td>
                    <td className="p-3">
                      <Select
                        value={request.status}
                        onValueChange={(value) => 
                          updateRequestMutation.mutate({ 
                            id: request.id, 
                            updates: { status: value as any } 
                          })
                        }
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">ממתין</SelectItem>
                          <SelectItem value="in_progress">בטיפול</SelectItem>
                          <SelectItem value="completed">הושלם</SelectItem>
                          <SelectItem value="cancelled">בוטל</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3">
                      <Select
                        value={request.priority}
                        onValueChange={(value) => 
                          updateRequestMutation.mutate({ 
                            id: request.id, 
                            updates: { priority: value as any } 
                          })
                        }
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">נמוך</SelectItem>
                          <SelectItem value="medium">בינוני</SelectItem>
                          <SelectItem value="high">גבוה</SelectItem>
                          <SelectItem value="urgent">דחוף</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-3 text-sm text-gray-500">
                      {new Date(request.created_at || '').toLocaleDateString('he-IL')}
                    </td>
                    <td className="p-3">
                      <Button variant="outline" size="sm">
                        פרטים
                      </Button>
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
