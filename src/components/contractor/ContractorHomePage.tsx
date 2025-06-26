import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { useNavigate } from 'react-router-dom';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { useContractorStats } from '@/hooks/useContractorStats';
import { useContractorActivity } from '@/hooks/useContractorActivity';
import StatsCards from '@/components/contractor/dashboard/StatsCards';
import RecentActivitySection from '@/components/contractor/dashboard/RecentActivitySection';
import QuickActionsSection from '@/components/contractor/dashboard/QuickActionsSection';
import ContractorDashboardHeader from '@/components/contractor/dashboard/ContractorDashboardHeader';

const ContractorHomePage = () => {
  const { profile, user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const navigate = useNavigate();

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useContractorProjects(user?.id);

  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading } = useContractorStats(user?.id, selectedProjectId, projects);

  // Fetch recent activity with mark-as-read support
  const { data: recentActivity = [], markActivityAsRead } = useContractorActivity(user?.id);

  const handleNewMessage = () => {
    navigate('/contractor/announcements');
  };

  const handleShowAllActivity = () => {
    navigate('/activity-log');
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
      <ContractorDashboardHeader
        profileName={profile?.full_name}
        selectedProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
        projects={projects}
        onNewMessage={handleNewMessage}
      />

      {/* Stats Cards */}
      <StatsCards stats={stats || {
        activeTenantsCount: 0,
        completedRequestsCount: 0,
        pendingRequestsCount: 0,
        highPriorityRequestsCount: 0
      }} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivitySection 
          activities={recentActivity} 
          onMarkAsRead={markActivityAsRead}
          onShowAll={handleShowAllActivity}
        />
        <QuickActionsSection />
      </div>

    </div>
  );
};

export default ContractorHomePage;
