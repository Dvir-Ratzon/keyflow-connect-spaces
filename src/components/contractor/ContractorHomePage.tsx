
import { useState } from 'react';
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

const ContractorHomePage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  
  // Dialog states
  const [showCreateAnnouncement, setShowCreateAnnouncement] = useState(false);

  // Fetch projects data
  const { data: projects = [], isLoading: projectsLoading, error: projectsError } = useQuery({
    queryKey: ["contractor-projects", profile?.id],
    queryFn: async (): Promise<Project[]> => {
      if (!profile?.id) return [];
      
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("contractor_id", profile.id)
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }
      
      return data || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  // Fetch service requests data
  const { data: serviceRequests = [], isLoading: requestsLoading, error: requestsError } = useQuery({
    queryKey: ["contractor-service-requests", profile?.id],
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('service_requests')
        .select('id, status, priority, project_id')
        .eq('contractor_id', profile.id);

      if (error) {
        console.error('Error fetching service requests:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  // Fetch tenants count
  const { data: totalTenants = 0, error: tenantsError } = useQuery({
    queryKey: ["contractor-tenants-count", profile?.id],
    queryFn: async (): Promise<number> => {
      if (!profile?.id) return 0;

      const { data: contractorProjects, error: projectsError } = await supabase
        .from('projects')
        .select('id')
        .eq('contractor_id', profile.id);

      if (projectsError) {
        console.error('Error fetching contractor projects:', projectsError);
        return 0;
      }

      if (!contractorProjects || contractorProjects.length === 0) {
        return 0;
      }

      const projectIds = contractorProjects.map(p => p.id);

      const { count, error } = await supabase
        .from('project_tenants')
        .select('*', { count: 'exact', head: true })
        .in('project_id', projectIds);

      if (error) {
        console.error('Error fetching tenant count:', error);
        return 0;
      }

      return count || 0;
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  // Handle errors with toast notifications
  if (projectsError) {
    toast.error('שגיאה בטעינת פרויקטים');
    console.error('Projects error:', projectsError);
  }
  
  if (requestsError) {
    toast.error('שגיאה בטעינת קריאות שירות');
    console.error('Service requests error:', requestsError);
  }
  
  if (tenantsError) {
    toast.error('שגיאה בטעינת נתוני דיירים');
    console.error('Tenants error:', tenantsError);
  }

  // Calculate metrics
  const metricsData = {
    activeProjects: projects.filter(p => p.status === 'active' || p.status === 'planning').length,
    openRequests: serviceRequests.filter(r => r.status === 'pending').length,
    urgentRequests: serviceRequests.filter(r => r.priority === 'urgent').length,
    connectedTenants: totalTenants,
    unreadAnnouncements: 0
  };

  const handleRefreshData = () => {
    queryClient.invalidateQueries({ queryKey: ["contractor-projects"] });
    queryClient.invalidateQueries({ queryKey: ["contractor-service-requests"] });
    queryClient.invalidateQueries({ queryKey: ["contractor-tenants-count"] });
  };

  const handleAnnouncementCreated = () => {
    setShowCreateAnnouncement(false);
    toast.success('הודעה נשלחה בהצלחה!');
  };

  const isLoading = projectsLoading || requestsLoading;

  // Loading skeleton for the entire page
  if (isLoading && !projects.length && !serviceRequests.length) {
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
          projects={projects}
          onAnnouncementCreated={handleAnnouncementCreated}
        />
      </div>
    </div>
  );
};

export default ContractorHomePage;
