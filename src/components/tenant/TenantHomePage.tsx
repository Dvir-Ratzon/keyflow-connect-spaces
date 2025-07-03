import React from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantStatsCards from './dashboard/TenantStatsCards';
import TenantRecentActivity from './dashboard/TenantRecentActivity';
import TenantQuickActions from './dashboard/TenantQuickActions';
import TenantImportantMessages from './dashboard/TenantImportantMessages';
import TenantMainCTA from './dashboard/TenantMainCTA';

const TenantHomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Header */}
        <TenantWelcomeHeader />

        {/* Main CTA Button */}
        <TenantMainCTA />

        {/* Stats Cards - Horizontal Layout */}
        <TenantStatsCards />

        {/* Content Sections - Compact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Quick Actions - Takes 1 column */}
          <div className="lg:col-span-1 h-full">
            <TenantQuickActions />
          </div>

          {/* Recent Activity - Takes 1 column */}
          <div className="lg:col-span-1 h-full">
            <TenantRecentActivity />
          </div>

          {/* Important Messages - Takes 1 column */}
          <div className="lg:col-span-1 h-full">
            <TenantImportantMessages />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
