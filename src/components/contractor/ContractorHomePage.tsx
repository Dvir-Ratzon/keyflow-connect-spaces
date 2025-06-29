
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { useNavigate } from 'react-router-dom';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useContractorStats } from '@/hooks/useContractorStats';
import { useContractorActivity } from '@/hooks/useContractorActivity';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import StatsCards from '@/components/contractor/dashboard/StatsCards';
import RecentActivitySection from '@/components/contractor/dashboard/RecentActivitySection';
import StatisticsTable from '@/components/contractor/dashboard/StatisticsTable';
import WelcomeHeader from '@/components/contractor/dashboard/WelcomeHeader';

const ContractorHomePage = () => {
  const { profile, user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const navigate = useNavigate();

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useContractorProjects(user?.id);

  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading } = useContractorStats(user?.id, selectedProjectId, projects);

  // Fetch recent activity with mark-as-read support
  const { data: recentActivity = [], isLoading: activityLoading, markActivityAsRead } = useContractorActivity(user?.id);

  const handleNewMessage = () => {
    navigate('/contractor/announcements');
  };

  const handleProjectViewOption = (option: 'all' | 'specific') => {
    if (option === 'all') {
      setSelectedProjectId('all');
    } else if (option === 'specific') {
      // For now, just show an alert - in the future this could open a project selection modal
      alert('בקרוב: אפשרות לבחירת פרויקט מסוים');
    }
  };

  // Get the button text based on projects count
  const getButtonText = () => {
    if (projectsLoading) return 'טוען...';
    if (projects.length === 0) return 'אין פרוייקטים';
    if (projects.length === 1) return 'פרוייקט אחד';
    return `${projects.length} פרוייקטים`;
  };

  if (projectsLoading || statsLoading) {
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
    <div dir="rtl" className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <WelcomeHeader 
        contractorName={profile?.full_name} 
        isLoading={projectsLoading || statsLoading}
        leftActions={
          <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
            <div className="relative flex-1">
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="h-12 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 w-full justify-between">
                    <ChevronDown className="h-4 w-4" />
                    {getButtonText()}
                    <i className="fas fa-building text-lg"></i>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-80 bg-white border border-gray-200 shadow-xl rounded-lg p-2" align="end">
                  <DropdownMenuItem 
                    onClick={() => handleProjectViewOption('all')}
                    className="text-right hover:bg-blue-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md"
                  >
                    <div className="flex items-center justify-end gap-3 w-full">
                      <span className="font-medium">כל הפרוייקטים</span>
                      <i className="fas fa-globe text-blue-500"></i>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleProjectViewOption('specific')}
                    className="text-right hover:bg-purple-50 transition-colors duration-200 py-3 px-4 cursor-pointer rounded-md"
                  >
                    <div className="flex items-center justify-end gap-3 w-full">
                      <span className="font-medium">צפייה בקריאות שירות של פרויקט מסוים (לבחירה)</span>
                      <i className="fas fa-building text-purple-500"></i>
                    </div>
                  </DropdownMenuItem>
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Statistics Table - Takes up 2 columns */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <StatisticsTable contractorId={user?.id} />
        </div>

        {/* Recent Activity Section - Takes up 1 column */}
        <div className="lg:col-span-1">
          <RecentActivitySection 
            activities={recentActivity} 
            isLoading={activityLoading}
            onMarkAsRead={markActivityAsRead}
          />
        </div>
      </div>
    </div>
  );
};

export default ContractorHomePage;
