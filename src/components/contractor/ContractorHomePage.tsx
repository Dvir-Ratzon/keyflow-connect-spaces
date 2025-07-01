
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import ContractorDashboardHeader from './dashboard/ContractorDashboardHeader';
import EnhancedStatsCards from './dashboard/EnhancedStatsCards';
import RecentActivitySection from './dashboard/RecentActivitySection';
import QuickActionsSection from './dashboard/QuickActionsSection';

const ContractorHomePage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6" dir="rtl">
      <ContractorDashboardHeader 
        selectedProjectId=""
        onProjectChange={() => {}}
        projects={[]}
        onNewMessage={() => {}}
      />
      
      {/* Enhanced Statistics Cards */}
      <EnhancedStatsCards contractorId={user?.id} />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivitySection 
          activities={[]}
          isLoading={false}
          error=""
          onMarkAsRead={() => {}}
        />
        <QuickActionsSection />
      </div>
    </div>
  );
};

export default ContractorHomePage;
