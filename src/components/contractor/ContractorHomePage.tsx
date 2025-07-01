
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import EnhancedStatsCards from './dashboard/EnhancedStatsCards';
import RecentActivitySection from './dashboard/RecentActivitySection';
import QuickActionsSection from './dashboard/QuickActionsSection';

const ContractorHomePage = () => {
  const { user, profile } = useAuth();

  return (
    <div className="space-y-6" dir="rtl">
      {/* Welcome Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-right">
          <h1 className="text-3xl font-bold text-blue-600 mb-2">
            שלום, {profile?.full_name?.split(' ')[0] || 'קבלן'}!
          </h1>
          <p className="text-gray-600 text-lg">
            ברוך הבא לפלטפורמת ניהול הדיירים שלך
          </p>
        </div>
      </div>
      
      {/* Enhanced Statistics Cards */}
      <EnhancedStatsCards contractorId={user?.id} />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivitySection />
        <QuickActionsSection />
      </div>
    </div>
  );
};

export default ContractorHomePage;
