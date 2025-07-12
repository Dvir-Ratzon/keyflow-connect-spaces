import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { useNavigate } from 'react-router-dom';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useContractorStats } from '@/hooks/useContractorStats';
import { useContractorActivity } from '@/hooks/useContractorActivity';
import { contractorLogger } from '@/utils/logger';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import StatsCards from '@/components/contractor/dashboard/StatsCards';
import RecentActivitySection from '@/components/contractor/dashboard/RecentActivitySection';
import StatisticsTable from '@/components/contractor/dashboard/StatisticsTable';
import WelcomeHeader from '@/components/contractor/dashboard/WelcomeHeader';
import TaskManager from '@/components/contractor/dashboard/TaskManager';
import { useQueryClient } from '@tanstack/react-query';

const ContractorHomePage = () => {
  const { profile, user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useContractorProjects(user?.id);

  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useContractorStats(user?.id, selectedProjectId, projects);

  // Fetch recent activity with mark-as-read support
  const { data: recentActivity = [], isLoading: activityLoading, markActivityAsRead } = useContractorActivity(user?.id);

  // Optimized cache invalidation handler
  const handleDataRefresh = useCallback(() => {
    contractorLogger.debug('Refreshing contractor dashboard data');
    const queryKeys = [
      'contractor-dashboard-stats',
      'contractor-stats', 
      'service-requests-with-files',
      'tenant-profiles'
    ];
    
    queryKeys.forEach(key => {
      queryClient.invalidateQueries({ queryKey: [key] });
    });
    refetchStats();
  }, [queryClient, refetchStats]);

  // Listen for changes in service requests and refresh stats
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        contractorLogger.info('Page became visible, refreshing data');
        handleDataRefresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [handleDataRefresh]);

  // Refresh stats when returning to this page - with more aggressive cache invalidation
  useEffect(() => {
    contractorLogger.debug('ContractorHomePage mounted, ensuring fresh data');
    handleDataRefresh();
  }, [handleDataRefresh]);

  // Optimized event handlers
  const handleNewMessage = useCallback(() => {
    navigate('/contractor/announcements');
  }, [navigate]);

  const handleProjectViewOption = useCallback((option: 'all' | 'specific') => {
    if (option === 'all') {
      setSelectedProjectId('all');
    } else if (option === 'specific') {
      // For now, just show an alert - in the future this could open a project selection modal
      alert('בקרוב: אפשרות לבחירת פרויקט מסוים');
    }
  }, []);

  // Memoized loading state
  const isLoading = useMemo(() => 
    projectsLoading || statsLoading, 
    [projectsLoading, statsLoading]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען נתונים...">
          <div className="max-w-7xl mx-auto">
            <div className="h-96 bg-gray-100 animate-pulse"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  return (
    <div dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Header Section */}
      <WelcomeHeader 
        contractorName={profile?.full_name} 
        isLoading={projectsLoading || statsLoading}
        leftActions={
          <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
            <div className="relative flex-1">
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="h-12 px-6 bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-md transition-all duration-200 hover:shadow-lg flex items-center gap-2 w-full justify-center"
                  >
                    <div className="flex items-center gap-2 justify-center w-full">
                      <i className="fas fa-building text-lg"></i>
                      {selectedProjectId === 'all' ? 'כל הפרוייקטים' : (projects.find(p => p.id === selectedProjectId)?.name || 'כל הפרוייקטים')}
                      <ChevronDown className="h-4 w-4 ml-2" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80 bg-white border border-gray-200 shadow-xl rounded-lg p-2" align="end">
                  <DropdownMenuItem 
                    onClick={() => setSelectedProjectId('all')}
                    className={`text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md ${selectedProjectId === 'all' ? 'bg-blue-100 text-blue-800' : ''}`}
                  >
                    <div className="flex items-center justify-end gap-3 w-full">
                      <span className="font-medium text-right w-full">כל הפרוייקטים</span>
                      <i className="fas fa-globe text-blue-500"></i>
                    </div>
                  </DropdownMenuItem>
                  {projects.map((project) => (
                    <DropdownMenuItem 
                      key={project.id}
                      onClick={() => setSelectedProjectId(project.id)}
                      className={`text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md ${selectedProjectId === project.id ? 'bg-blue-100 text-blue-800' : ''}`}
                    >
                      <div className="flex items-center justify-end gap-3 w-full">
                        <span className="font-medium text-right w-full">{project.name}</span>
                        <i className="fas fa-building text-blue-500"></i>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCards stats={stats || {
          activeTenantsCount: 0,
          completedRequestsCount: 0,
          pendingRequestsCount: 0,
          highPriorityRequestsCount: 0
        }} />
      </div>

      {/* Main Content: Task Manager first, then Recent Activity below */}
      <div className="flex flex-col gap-6">
        <TaskManager contractorId={user?.id} />
      </div>
    </div>
  );
};

export default ContractorHomePage;
