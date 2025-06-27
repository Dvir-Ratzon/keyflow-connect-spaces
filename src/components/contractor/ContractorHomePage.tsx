
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { useNavigate } from 'react-router-dom';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useContractorStats } from '@/hooks/useContractorStats';
import { useContractorActivity } from '@/hooks/useContractorActivity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search } from 'lucide-react';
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
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select 
                value={selectedProjectId} 
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full pr-10 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right rounded-md border px-3 py-2 text-sm"
                dir="rtl"
              >
                <option value="all">כל הפרויקטים</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
            <Button 
              className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-md transition-all duration-200 hover:shadow-lg" 
              onClick={handleNewMessage}
            >
              <Plus className="h-4 w-4" />
              הודעה חדשה
            </Button>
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
