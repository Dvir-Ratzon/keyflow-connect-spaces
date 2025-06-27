
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { useNavigate } from 'react-router-dom';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useContractorStats } from '@/hooks/useContractorStats';
import { useContractorActivity } from '@/hooks/useContractorActivity';
import StatsCards from '@/components/contractor/dashboard/StatsCards';
import RecentActivitySection from '@/components/contractor/dashboard/RecentActivitySection';
import StatisticsTable from '@/components/contractor/dashboard/StatisticsTable';
import ContractorDashboardHeader from '@/components/contractor/dashboard/ContractorDashboardHeader';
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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען נתונים...">
          <div className="max-w-7xl mx-auto">
            <div className="h-96 bg-white rounded-xl shadow-sm animate-pulse"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20" dir="rtl">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        
        {/* Welcome Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <WelcomeHeader 
            contractorName={profile?.full_name} 
            isLoading={projectsLoading || statsLoading} 
          />
          
          {/* Dashboard Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <div className="flex items-center gap-4">
              <select 
                value={selectedProjectId} 
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                dir="rtl"
              >
                <option value="all">כל הפרויקטים</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              
              <button 
                onClick={handleNewMessage}
                className="bg-gradient-to-l from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
              >
                הודעה חדשה
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCards stats={stats || {
            activeTenantsCount: 0,
            completedRequestsCount: 0,
            pendingRequestsCount: 0,
            highPriorityRequestsCount: 0
          }} />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Statistics Table - Takes up 2 columns */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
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
    </div>
  );
};

export default ContractorHomePage;
