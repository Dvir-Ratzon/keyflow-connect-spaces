
import React from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantStatsCards from './dashboard/TenantStatsCards';
import TenantRecentActivity from './dashboard/TenantRecentActivity';
import TenantQuickActions from './dashboard/TenantQuickActions';
import TenantImportantMessages from './dashboard/TenantImportantMessages';

const TenantHomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <TenantWelcomeHeader />

        {/* Stats Cards */}
        <TenantStatsCards />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <TenantRecentActivity />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <TenantQuickActions />
            <TenantImportantMessages />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
