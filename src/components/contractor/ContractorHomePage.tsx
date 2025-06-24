
import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Modular components
import WelcomeHeader from './dashboard/WelcomeHeader';
import MetricsCards from './dashboard/MetricsCards';
import QuickActions from './dashboard/QuickActions';
import RecentActivity from './dashboard/RecentActivity';

// Dialogs
import CreateAnnouncementDialog from '@/components/dialogs/CreateAnnouncementDialog';

// Skeleton components
import { EnhancedSkeleton, CardSkeleton } from '@/components/ui/enhanced-skeleton';

interface Project {
  id: string;
  name: string;
  address: string;
  created_at: string;
  status: 'planning' | 'active' | 'completed' | 'paused';
  contractor_id: string;
  description: string | null;
  end_date: string | null;
  project_code: string | null;
  start_date: string | null;
  updated_at: string | null;
  service_requests_count?: number;
}

interface ServiceRequest {
  id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  project_id: string;
}

// Combined dashboard data query for better performance
const useDashboardData = (contractorId: string | undefined) => {
  return useQuery({
    queryKey: ["contractor-dashboard-data", contractorId],
    queryFn: async () => {
      if (!contractorId) return null;

      // Fetch all data in parallel for better performance
      const [projectsResponse, serviceRequestsResponse, tenantsResponse] = await Promise.all([
        supabase
          .from("projects")
          .select("*")
          .eq("contractor_id", contractorId)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('service_requests')
          .select('id, status, priority, project_id')
          .eq('contractor_id', contractorId),
        
        supabase
          .from('projects')
          .select('id')
          .eq('contractor_id', contractorId)
          .then(async ({ data: contractorProjects, error }) => {
            if (error || !contractorProjects?.length) return { count: 0, error };
            
            const projectIds = contractorProjects.map(p => p.id);
            return supabase
              .from('project_tenants')
              .select('*', { count: 'exact', head: true })
              .in('project_id', projectIds);
          })
      ]);

      const projects = projectsResponse.data || [];
      const serviceRequests = serviceRequestsResponse.data || [];
      const totalTenants = tenantsResponse.count || 0;

      return {
        projects,
        serviceRequests,
        totalTenants,
        errors: {
          projects: projectsResponse.error,
          serviceRequests: serviceRequestsResponse.error,
          tenants: tenantsResponse.error
        }
      };
    },
    enabled: !!contractorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

const ContractorHomePage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  
  // Dialog states
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);

  // Fetch dashboard data
  const { data: dashboardData, isLoading, error } = useDashboardData(profile?.id);

  // Memoized metrics calculation
  const metricsData = useMemo(() => {
    if (!dashboardData) {
      return {
        activeProjects: 0,
        openRequests: 0,
        urgentRequests: 0,
        connectedTenants: 0,
        unreadAnnouncements: 0
      };
    }

    const { projects, serviceRequests, totalTenants } = dashboardData;

    return {
      activeProjects: projects.filter(p => p.status === 'active' || p.status === 'planning').length,
      openRequests: serviceRequests.filter(r => r.status === 'pending').length,
      urgentRequests: serviceRequests.filter(r => r.priority === 'urgent').length,
      connectedTenants: totalTenants,
      unreadAnnouncements: 0
    };
  }, [dashboardData]);

  // Handle errors with toast notifications
  if (error) {
    toast.error('שגיאה בטעינת נתוני לוח הבקרה');
    console.error('Dashboard error:', error);
  }

  const handleRefreshData = () => {
    queryClient.invalidateQueries({ queryKey: ["contractor-dashboard-data"] });
  };

  const handleAnnouncementCreated = () => {
    setShowCreateAnnouncement(false);
    toast.success('הודעה נשלחה בהצלחה!');
  };

  // Early loading state - show immediately when profile doesn't exist yet
  if (!profile && isLoading) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
          {/* Welcome Header Skeleton */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <EnhancedSkeleton variant="circular" />
              <div className="space-y-2">
                <EnhancedSkeleton height="28px" width="300px" />
                <EnhancedSkeleton height="20px" width="200px" />
              </div>
            </div>
          </div>

          {/* Metrics Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <EnhancedSkeleton height="20px" width="80px" />
                    <EnhancedSkeleton height="32px" width="60px" />
                  </div>
                  <EnhancedSkeleton variant="circular" height="48px" width="48px" />
                </div>
              </div>
            ))}
          </div>

          {/* Content Grid Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <CardSkeleton className="bg-white rounded-lg shadow-sm" />
            </div>
            <div className="lg:col-span-1">
              <CardSkeleton className="bg-white rounded-lg shadow-sm" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading skeleton for the entire page when data is loading
  if (isLoading && !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50" dir="rtl">
        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
          {/* Welcome Header Skeleton */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <EnhancedSkeleton variant="circular" />
              <div className="space-y-2">
                <EnhancedSkeleton height="28px" width="300px" />
                <EnhancedSkeleton height="20px" width="200px" />
              </div>
            </div>
          </div>

          {/* Metrics Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <EnhancedSkeleton height="20px" width="80px" />
                    <EnhancedSkeleton height="32px" width="60px" />
                  </div>
                  <EnhancedSkeleton variant="circular" height="48px" width="48px" />
                </div>
              </div>
            ))}
          </div>

          {/* Content Grid Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <CardSkeleton className="bg-white rounded-lg shadow-sm" />
            </div>
            <div className="lg:col-span-1">
              <CardSkeleton className="bg-white rounded-lg shadow-sm" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Welcome Header */}
        <WelcomeHeader 
          contractorName={profile?.full_name} 
          isLoading={!profile} 
        />

        {/* Key Metrics */}
        <MetricsCards 
          data={metricsData} 
          isLoading={isLoading} 
        />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <QuickActions 
              onSendAnnouncement={() => setShowCreateAnnouncement(true)}
            />
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-1">
            <RecentActivity 
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* Dialogs */}
        <CreateAnnouncementDialog
          open={showCreateAnnouncement}
          onOpenChange={setShowCreateAnnouncement}
          projects={dashboardData?.projects || []}
          onAnnouncementCreated={handleAnnouncementCreated}
        />
      </div>
    </div>
  );
};

export default ContractorHomePage;
