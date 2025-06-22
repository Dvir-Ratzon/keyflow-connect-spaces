
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Database } from '@/integrations/supabase/types';
import ServiceRequestsTable from '@/components/tables/ServiceRequestsTable';
import { AlertTriangle, CheckCircle2, Clock, FileText } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type Project = Database['public']['Tables']['projects']['Row'];

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();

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

  const isLoading = requestsLoading || projectsLoading;

  // Calculate stats
  const pendingRequests = serviceRequests.filter(r => r.status === 'pending').length;
  const inProgressRequests = serviceRequests.filter(r => r.status === 'in_progress').length;
  const completedRequests = serviceRequests.filter(r => r.status === 'completed').length;
  const totalRequests = serviceRequests.length;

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
          <ServiceRequestsTable
            requests={serviceRequests}
            projects={projects}
            onRequestsUpdate={() => {
              // Refresh data when requests are updated
            }}
            isContractor={true}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorServiceRequestsPage;
