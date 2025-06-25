
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StatsCards from '@/components/contractor/dashboard/StatsCards';
import RecentActivitySection from '@/components/contractor/dashboard/RecentActivitySection';
import QuickActionsSection from '@/components/contractor/dashboard/QuickActionsSection';

const ContractorHomePage = () => {
  const { profile, user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const navigate = useNavigate();

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['contractor-projects', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('projects')
        .select(`
          id,
          name,
          address
        `)
        .eq('contractor_id', user.id);

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user?.id
  });

  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['contractor-dashboard-stats', user?.id, selectedProjectId],
    queryFn: async () => {
      if (!user?.id) return {
        activeTenantsCount: 0,
        completedRequestsCount: 0,
        pendingRequestsCount: 0,
        highPriorityRequestsCount: 0
      };

      // Get tenants count
      let tenantsQuery = supabase
        .from('project_tenants')
        .select('*', { count: 'exact', head: true });

      if (selectedProjectId !== 'all') {
        tenantsQuery = tenantsQuery.eq('project_id', selectedProjectId);
      } else {
        // Filter by contractor's projects
        const contractorProjects = projects.map(p => p.id);
        if (contractorProjects.length > 0) {
          tenantsQuery = tenantsQuery.in('project_id', contractorProjects);
        }
      }

      const { count: activeTenantsCount } = await tenantsQuery;

      // Get service requests stats
      let requestsQuery = supabase
        .from('service_requests')
        .select('status, priority');

      if (selectedProjectId !== 'all') {
        requestsQuery = requestsQuery.eq('project_id', selectedProjectId);
      } else {
        requestsQuery = requestsQuery.eq('contractor_id', user.id);
      }

      const { data: serviceRequests } = await requestsQuery;

      const completedRequestsCount = serviceRequests?.filter(req => req.status === 'completed').length || 0;
      const pendingRequestsCount = serviceRequests?.filter(req => req.status === 'pending' || req.status === 'in_progress').length || 0;
      const highPriorityRequestsCount = serviceRequests?.filter(req => req.priority === 'high' || req.priority === 'urgent').length || 0;

      return {
        activeTenantsCount: activeTenantsCount || 0,
        completedRequestsCount,
        pendingRequestsCount,
        highPriorityRequestsCount
      };
    },
    enabled: !!user?.id && projects.length >= 0
  });

  // Fetch recent activity
  const { data: recentActivity = [] } = useQuery({
    queryKey: ['contractor-recent-activity', user?.id, selectedProjectId],
    queryFn: async () => {
      if (!user?.id) return [];

      // Get recent service requests
      let requestsQuery = supabase
        .from('service_requests')
        .select(`
          id,
          title,
          description,
          status,
          priority,
          created_at,
          category
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (selectedProjectId !== 'all') {
        requestsQuery = requestsQuery.eq('project_id', selectedProjectId);
      } else {
        requestsQuery = requestsQuery.eq('contractor_id', user.id);
      }

      const { data: requests } = await requestsQuery;

      const activities = (requests || []).map(request => ({
        id: request.id,
        type: 'service_request' as const,
        title: request.title,
        description: `${request.category} - ${request.description.substring(0, 50)}...`,
        time: request.created_at,
        status: request.status,
        priority: (request.priority === 'urgent' ? 'high' : request.priority) as 'low' | 'medium' | 'high'
      }));

      return activities;
    },
    enabled: !!user?.id
  });

  const handleNewMessage = () => {
    navigate('/contractor/announcements');
  };

  if (projectsLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען נתונים...">
          <div className="max-w-7xl mx-auto">
            <div className="h-96 bg-white rounded-lg"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6" dir="rtl">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div className="text-right">
          <h1 className="text-3xl font-bold text-blue-600 mb-2">
            שלום, {profile?.full_name?.split(' ')[0] || 'קבלן'}!
          </h1>
          <p className="text-gray-600 text-lg">
            ברוך הבא לפלטפורמת ניהול הדיירים שלך
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-64 bg-white border-gray-200 text-right">
              <SelectValue placeholder="כל הפרויקטים" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200">
              <SelectItem value="all">כל הפרויקטים</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button onClick={handleNewMessage} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 ml-2" />
            הודעה חדשה
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats || {
        activeTenantsCount: 0,
        completedRequestsCount: 0,
        pendingRequestsCount: 0,
        highPriorityRequestsCount: 0
      }} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivitySection activities={recentActivity} />
        <QuickActionsSection />
      </div>

    </div>
  );
};

export default ContractorHomePage;
